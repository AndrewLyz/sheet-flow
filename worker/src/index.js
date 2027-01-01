/**
 * SheetFlow — 無狀態 Google OAuth 2.0 Refresh Proxy（Cloudflare Worker）
 *
 * 職責：
 * - 僅負責保管 GOOGLE_CLIENT_SECRET 與 TOKEN_ENCRYPTION_KEY（存於 Worker Secrets，絕不進 Git）
 * - 將 GIS initCodeClient 取得的 authorization code 換成 access_token + AES-256-GCM 加密之 refreshBlob
 * - 以 refreshBlob 靜默換發新 access_token（無需資料庫、100% 相容 iOS Safari Standalone PWA）
 * - 完全不經手、不讀取、不儲存任何使用者記帳資料（帳務資料一律由瀏覽器直連 Google Sheets API）
 */

const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const GOOGLE_REVOKE_ENDPOINT = 'https://oauth2.googleapis.com/revoke';
const DEFAULT_ALLOWED_ORIGINS =
  'https://andrewlyz.github.io,http://127.0.0.1:8765,http://localhost:8765,http://localhost:8080,http://localhost:4173';
const BLOB_PREFIX = 'sf1.';

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function deriveAesKey(secret) {
  const raw = String(secret || '').trim();
  if (!raw) {
    throw new Error('Missing TOKEN_ENCRYPTION_KEY');
  }
  const encoded = new TextEncoder().encode(raw);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function encryptRefreshToken(plainText, secret) {
  const key = await deriveAesKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(String(plainText || ''));
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data));
  return `${BLOB_PREFIX}${bytesToBase64Url(iv)}.${bytesToBase64Url(encrypted)}`;
}

export async function decryptRefreshToken(blob, secret) {
  const str = String(blob || '').trim();
  if (!str.startsWith(BLOB_PREFIX)) {
    throw new Error('Invalid refresh blob format');
  }
  const parts = str.slice(BLOB_PREFIX.length).split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new Error('Malformed refresh blob');
  }
  const iv = base64UrlToBytes(parts[0]);
  const ciphertext = base64UrlToBytes(parts[1]);
  const key = await deriveAesKey(secret);
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  return new TextDecoder().decode(decrypted);
}

function parseAllowedOrigins(env) {
  const raw = String(env?.ALLOWED_ORIGINS || DEFAULT_ALLOWED_ORIGINS);
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim().replace(/\/+$/g, ''))
      .filter(Boolean),
  );
}

function buildCorsHeaders(origin) {
  const headers = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
    'Cache-Control': 'no-store',
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function jsonResponse(body, status = 200, origin = '') {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(origin),
    },
  });
}

async function readJsonBody(request) {
  try {
    const text = await request.text();
    if (!text) return {};
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function handleAuthProxyRequest(request, env = {}, fetchImpl = (...args) => fetch(...args)) {
  const url = new URL(request.url);
  const origin = (request.headers.get('Origin') || '').trim().replace(/\/+$/g, '');
  const allowedOrigins = parseAllowedOrigins(env);
  const isAuthRoute = url.pathname.startsWith('/auth/');

  if ((origin && !allowedOrigins.has(origin)) || (isAuthRoute && !origin)) {
    return jsonResponse({ ok: false, error: 'ORIGIN_NOT_ALLOWED', message: '不允許的來源網址' }, 403, '');
  }

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: buildCorsHeaders(origin) });
  }

  if (request.method === 'GET' && url.pathname === '/health') {
    return jsonResponse({ ok: true, service: 'sheetflow-auth-proxy' }, 200, origin);
  }

  const clientId = String(env?.GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = String(env?.GOOGLE_CLIENT_SECRET || '').trim();
  const encKey = String(env?.TOKEN_ENCRYPTION_KEY || '').trim();

  if (!clientId || !clientSecret || !encKey) {
    return jsonResponse(
      { ok: false, error: 'SERVER_MISCONFIGURED', message: 'Worker 尚未完成環境變數設定' },
      500,
      origin,
    );
  }

  if (request.method === 'POST' && url.pathname === '/auth/exchange') {
    const body = await readJsonBody(request);
    if (!body || typeof body.code !== 'string' || !body.code.trim()) {
      return jsonResponse({ ok: false, error: 'INVALID_REQUEST', message: '缺少授權碼（code）' }, 400, origin);
    }

    const params = new URLSearchParams({
      code: body.code.trim(),
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: 'postmessage',
      grant_type: 'authorization_code',
    });

    const tokenRes = await fetchImpl(GOOGLE_TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });
    const tokenData = await tokenRes.json().catch(() => ({}));

    if (!tokenRes.ok || !tokenData.access_token) {
      return jsonResponse(
        {
          ok: false,
          error: tokenData.error || 'EXCHANGE_FAILED',
          message: tokenData.error_description || 'Google 授權碼交換失敗',
        },
        400,
        origin,
      );
    }

    let refreshBlob = '';
    if (typeof tokenData.refresh_token === 'string' && tokenData.refresh_token.trim()) {
      refreshBlob = await encryptRefreshToken(tokenData.refresh_token.trim(), encKey);
    }

    return jsonResponse(
      {
        ok: true,
        accessToken: tokenData.access_token,
        expiresIn: Number(tokenData.expires_in) || 3600,
        scope: typeof tokenData.scope === 'string' ? tokenData.scope : '',
        refreshBlob,
      },
      200,
      origin,
    );
  }

  if (request.method === 'POST' && url.pathname === '/auth/refresh') {
    const body = await readJsonBody(request);
    if (!body || typeof body.refreshBlob !== 'string' || !body.refreshBlob.trim()) {
      return jsonResponse({ ok: false, error: 'INVALID_REQUEST', message: '缺少續期憑證' }, 400, origin);
    }

    let refreshToken = '';
    try {
      refreshToken = await decryptRefreshToken(body.refreshBlob, encKey);
    } catch {
      return jsonResponse(
        { ok: false, error: 'INVALID_GRANT', message: '續期憑證無效，請重新連結 Google 帳號' },
        401,
        origin,
      );
    }

    const params = new URLSearchParams({
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
    });

    const tokenRes = await fetchImpl(GOOGLE_TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });
    const tokenData = await tokenRes.json().catch(() => ({}));

    if (!tokenRes.ok || !tokenData.access_token) {
      const isInvalidGrant = tokenData.error === 'invalid_grant';
      return jsonResponse(
        {
          ok: false,
          error: isInvalidGrant ? 'INVALID_GRANT' : tokenData.error || 'REFRESH_FAILED',
          message: isInvalidGrant
            ? 'Google 授權已失效，請重新連結帳號'
            : tokenData.error_description || '靜默更新授權失敗',
        },
        isInvalidGrant ? 401 : 502,
        origin,
      );
    }

    let nextRefreshBlob = '';
    if (typeof tokenData.refresh_token === 'string' && tokenData.refresh_token.trim()) {
      nextRefreshBlob = await encryptRefreshToken(tokenData.refresh_token.trim(), encKey);
    }

    return jsonResponse(
      {
        ok: true,
        accessToken: tokenData.access_token,
        expiresIn: Number(tokenData.expires_in) || 3600,
        scope: typeof tokenData.scope === 'string' ? tokenData.scope : '',
        ...(nextRefreshBlob ? { refreshBlob: nextRefreshBlob } : {}),
      },
      200,
      origin,
    );
  }

  if (request.method === 'POST' && url.pathname === '/auth/revoke') {
    const body = await readJsonBody(request);
    if (body && typeof body.refreshBlob === 'string' && body.refreshBlob.trim()) {
      try {
        const refreshToken = await decryptRefreshToken(body.refreshBlob, encKey);
        await fetchImpl(`${GOOGLE_REVOKE_ENDPOINT}?token=${encodeURIComponent(refreshToken)}`, {
          method: 'POST',
        });
      } catch {}
    }
    return jsonResponse({ ok: true }, 200, origin);
  }

  return jsonResponse({ ok: false, error: 'NOT_FOUND', message: '找不到路徑' }, 404, origin);
}

export default {
  fetch(request, env) {
    return handleAuthProxyRequest(request, env);
  },
};
