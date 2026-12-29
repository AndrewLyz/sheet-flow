/**
 * SheetFlow — Google Identity Services (GIS) OAuth 2.0 Token Client 封裝模組
 *
 * - 純前端取得 access_token（嚴禁在前端放入 Client Secret）
 * - access_token 與 expiresAt 僅存於 sessionStorage（不落地至 localStorage），並提供記憶體 fallback
 * - 僅在使用者主動點擊事件內呼叫 requestAccessToken()，相容 iOS Safari / PWA 彈窗限制
 */

import {
  DEFAULT_GOOGLE_CLIENT_ID,
  GOOGLE_OAUTH_SCOPES,
  REQUIRED_GOOGLE_SCOPES,
} from './config/sheetSchema.js';

export const GOOGLE_TOKEN_STORAGE_KEY = 'sheetflow_google_token_v1';
const TOKEN_EXPIRY_BUFFER_MS = 30 * 1000;

function getDefaultSessionStorage() {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
  } catch {}
  return null;
}

function hasRequiredScopes(oauth2, resp) {
  if (oauth2 && typeof oauth2.hasGrantedAllScopes === 'function') {
    try {
      return Boolean(oauth2.hasGrantedAllScopes(resp, ...REQUIRED_GOOGLE_SCOPES));
    } catch {}
  }
  if (!resp || typeof resp.scope !== 'string' || !resp.scope.trim()) {
    return true;
  }
  const granted = new Set(resp.scope.trim().split(/\s+/));
  return REQUIRED_GOOGLE_SCOPES.every((scope) => granted.has(scope));
}

export function createGoogleAuth({
  store,
  sessionStorageImpl = getDefaultSessionStorage(),
  fetchImpl = (...args) => globalThis.fetch(...args),
  getGisOAuth2 = () => globalThis.google?.accounts?.oauth2,
  clock = () => Date.now(),
} = {}) {
  let memoryToken = null;

  function getClientId() {
    const cfg = store?.getConfig?.() || {};
    const override = typeof cfg.clientIdOverride === 'string' ? cfg.clientIdOverride.trim() : '';
    return override || DEFAULT_GOOGLE_CLIENT_ID;
  }

  function readTokenRecord() {
    if (memoryToken && memoryToken.accessToken) {
      return memoryToken;
    }
    if (!sessionStorageImpl) return null;
    try {
      const raw = sessionStorageImpl.getItem(GOOGLE_TOKEN_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.accessToken === 'string' && parsed.accessToken) {
        memoryToken = {
          accessToken: parsed.accessToken,
          expiresAt: Number(parsed.expiresAt) || 0,
          scope: typeof parsed.scope === 'string' ? parsed.scope : '',
        };
        return memoryToken;
      }
    } catch {}
    return null;
  }

  function writeTokenRecord(record) {
    memoryToken = record;
    if (!sessionStorageImpl) return;
    try {
      if (!record) {
        sessionStorageImpl.removeItem(GOOGLE_TOKEN_STORAGE_KEY);
      } else {
        sessionStorageImpl.setItem(GOOGLE_TOKEN_STORAGE_KEY, JSON.stringify(record));
      }
    } catch {}
  }

  function getAccessToken() {
    const record = readTokenRecord();
    if (!record || !record.accessToken) return '';
    if (record.expiresAt && clock() >= record.expiresAt - TOKEN_EXPIRY_BUFFER_MS) {
      return '';
    }
    return record.accessToken;
  }

  function hasValidToken() {
    return Boolean(getAccessToken());
  }

  function getAuthState() {
    if (!getClientId()) return 'unconfigured';
    if (hasValidToken()) return 'ready';
    if (store?.hasValidConfig?.()) return 'expired';
    return 'signed_out';
  }

  function markTokenExpired() {
    writeTokenRecord(null);
  }

  async function fetchUserEmail(accessToken) {
    try {
      const res = await fetchImpl('https://www.googleapis.com/oauth2/v3/userinfo', {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res || !res.ok) return '';
      const data = await res.json();
      return typeof data?.email === 'string' ? data.email.trim() : '';
    } catch {
      return '';
    }
  }

  function requestAccessToken({ prompt = '', loginHint = '' } = {}) {
    const clientId = getClientId();
    if (!clientId) {
      return Promise.resolve({
        ok: false,
        error: 'MISSING_CLIENT_ID',
        message: '尚未設定 Google OAuth Client ID',
      });
    }
    const oauth2 = typeof getGisOAuth2 === 'function' ? getGisOAuth2() : null;
    if (!oauth2 || typeof oauth2.initTokenClient !== 'function') {
      return Promise.resolve({
        ok: false,
        error: 'GIS_UNAVAILABLE',
        message: 'Google 登入元件尚未載入，請確認網路連線後再試',
      });
    }

    return new Promise((resolve) => {
      let settled = false;
      const done = (result) => {
        if (settled) return;
        settled = true;
        resolve(result);
      };

      try {
        const client = oauth2.initTokenClient({
          client_id: clientId,
          scope: GOOGLE_OAUTH_SCOPES.join(' '),
          callback: async (resp) => {
            if (!resp || resp.error) {
              const code = resp?.error || 'AUTH_FAILED';
              const msg =
                code === 'access_denied'
                  ? '已取消 Google 授權，若要同步請重新連結並允許權限'
                  : resp?.error_description || 'Google 授權失敗，請稍後再試';
              done({ ok: false, error: code, message: msg });
              return;
            }
            if (!resp.access_token) {
              done({
                ok: false,
                error: 'EMPTY_TOKEN',
                message: '未取得 Google 授權權杖，請重新嘗試',
              });
              return;
            }
            if (!hasRequiredScopes(oauth2, resp)) {
              done({
                ok: false,
                error: 'INSUFFICIENT_SCOPE',
                message: '請勾選 Google 試算表與檔案存取權限才能自動建表與同步',
              });
              return;
            }
            const expiresInSec = Math.max(60, Number(resp.expires_in) || 3600);
            const expiresAt = clock() + expiresInSec * 1000;
            writeTokenRecord({
              accessToken: resp.access_token,
              expiresAt,
              scope: typeof resp.scope === 'string' ? resp.scope : '',
            });
            const grantedScopes = typeof resp.scope === 'string' ? resp.scope : '';
            const shouldFetchEmail =
              !grantedScopes || grantedScopes.includes('userinfo.email') || grantedScopes.includes('email');
            const email = shouldFetchEmail ? await fetchUserEmail(resp.access_token) : '';
            done({
              ok: true,
              accessToken: resp.access_token,
              expiresAt,
              email,
            });
          },
          error_callback: (err) => {
            const type = err?.type || 'unknown';
            if (type === 'popup_closed') {
              done({ ok: false, error: 'POPUP_CLOSED', message: '已關閉 Google 授權視窗' });
            } else if (type === 'popup_failed_to_open') {
              done({
                ok: false,
                error: 'POPUP_BLOCKED',
                message: '無法開啟授權視窗，請確認瀏覽器未封鎖彈出式視窗',
              });
            } else {
              done({
                ok: false,
                error: 'AUTH_ERROR',
                message: 'Google 授權過程發生錯誤，請稍後再試',
              });
            }
          },
        });

        const reqOpts = { prompt };
        if (loginHint) {
          reqOpts.hint = loginHint;
        }
        client.requestAccessToken(reqOpts);
      } catch (err) {
        done({
          ok: false,
          error: 'AUTH_EXCEPTION',
          message: err?.message || '無法啟動 Google 授權視窗',
        });
      }
    });
  }

  function signOut() {
    const token = readTokenRecord()?.accessToken || '';
    const oauth2 = typeof getGisOAuth2 === 'function' ? getGisOAuth2() : null;
    if (token && oauth2 && typeof oauth2.revoke === 'function') {
      try {
        oauth2.revoke(token, () => {});
      } catch {}
    }
    writeTokenRecord(null);
  }

  return {
    getClientId,
    getAccessToken,
    hasValidToken,
    getAuthState,
    requestAccessToken,
    markTokenExpired,
    signOut,
  };
}
