/**
 * SheetFlow — Google Identity Services (GIS) OAuth 2.0 認證模組
 *
 * 支援兩種模式：
 * 1. 長期靜默續期模式（已設定 Auth Proxy URL）：
 *    - 使用 GIS initCodeClient（ux_mode: 'popup'，免設定 Redirect URI）
 *    - 透過無狀態 Cloudflare Worker 換取 access_token 與 AES-256-GCM 加密之 refreshBlob
 *    - 超過 1 小時自動背景靜默換新 access_token，無需重新彈窗授權
 * 2. 純前端降級模式（未設定 Auth Proxy URL）：
 *    - 自動退回 GIS initTokenClient（1 小時效期）
 *
 * 嚴禁於前端存放 Client Secret；Token 與加密 refreshBlob 存於 localStorage（解決 iOS Standalone PWA 重開清空 sessionStorage 問題）。
 */

import {
  DEFAULT_GOOGLE_CLIENT_ID,
  DEFAULT_AUTH_PROXY_URL,
  GOOGLE_OAUTH_SCOPES,
  REQUIRED_GOOGLE_SCOPES,
} from './config/sheetSchema.js';

export const GOOGLE_TOKEN_STORAGE_KEY = 'sheetflow_google_token_v1';
const TOKEN_EXPIRY_BUFFER_MS = 30 * 1000;

export function hasUsableAuthSession(auth, defaultWhenMissing = true) {
  if (!auth) return defaultWhenMissing;
  if (typeof auth.hasUsableSession === 'function') return Boolean(auth.hasUsableSession());
  if (typeof auth.hasValidToken === 'function') return Boolean(auth.hasValidToken());
  return defaultWhenMissing;
}

function getDefaultLocalStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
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
  const scopeStr = typeof resp?.scope === 'string' ? resp.scope.trim() : '';
  if (!scopeStr) return true;
  const granted = new Set(scopeStr.split(/\s+/));
  return REQUIRED_GOOGLE_SCOPES.every((scope) => granted.has(scope));
}

export function createGoogleAuth({
  store,
  storageImpl = undefined,
  sessionStorageImpl = undefined,
  fetchImpl = (...args) => globalThis.fetch(...args),
  getGisOAuth2 = () => globalThis.google?.accounts?.oauth2,
  clock = () => Date.now(),
} = {}) {
  const tokenStorage = storageImpl ?? sessionStorageImpl ?? getDefaultLocalStorage();
  let memoryToken = null;
  let inflightRefresh = null;

  function getClientId() {
    const cfg = store?.getConfig?.() || {};
    const override = typeof cfg.clientIdOverride === 'string' ? cfg.clientIdOverride.trim() : '';
    return override || DEFAULT_GOOGLE_CLIENT_ID;
  }

  function getAuthProxyUrl() {
    if (typeof store?.getEffectiveAuthProxyUrl === 'function') {
      return store.getEffectiveAuthProxyUrl();
    }
    const cfg = store?.getConfig?.() || {};
    const override =
      typeof cfg.authProxyUrlOverride === 'string' ? cfg.authProxyUrlOverride.trim() : '';
    return override || DEFAULT_AUTH_PROXY_URL;
  }

  function readTokenRecord() {
    if (memoryToken && (memoryToken.accessToken || memoryToken.refreshBlob)) {
      return memoryToken;
    }
    if (!tokenStorage) return null;
    try {
      const raw = tokenStorage.getItem(GOOGLE_TOKEN_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && (typeof parsed.accessToken === 'string' || typeof parsed.refreshBlob === 'string')) {
        memoryToken = {
          accessToken: typeof parsed.accessToken === 'string' ? parsed.accessToken : '',
          expiresAt: Number(parsed.expiresAt) || 0,
          scope: typeof parsed.scope === 'string' ? parsed.scope : '',
          refreshBlob: typeof parsed.refreshBlob === 'string' ? parsed.refreshBlob : '',
        };
        return memoryToken;
      }
    } catch {}
    return null;
  }

  function writeTokenRecord(record) {
    memoryToken = record;
    if (!tokenStorage) return;
    try {
      if (!record || (!record.accessToken && !record.refreshBlob)) {
        tokenStorage.removeItem(GOOGLE_TOKEN_STORAGE_KEY);
      } else {
        tokenStorage.setItem(GOOGLE_TOKEN_STORAGE_KEY, JSON.stringify(record));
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

  function canSilentRefresh() {
    const proxyUrl = getAuthProxyUrl();
    const record = readTokenRecord();
    return Boolean(proxyUrl && record && record.refreshBlob);
  }

  function hasUsableSession() {
    return Boolean(hasValidToken() || canSilentRefresh());
  }

  function getAuthState() {
    if (!getClientId()) return 'unconfigured';
    if (hasUsableSession()) return 'ready';
    if (store?.hasValidConfig?.()) return 'expired';
    return 'signed_out';
  }

  function markTokenExpired() {
    const current = readTokenRecord();
    if (current && current.refreshBlob) {
      // Preserve encrypted refreshBlob so the next request can silently refresh
      writeTokenRecord({
        accessToken: '',
        expiresAt: 0,
        scope: current.scope || '',
        refreshBlob: current.refreshBlob,
      });
    } else {
      writeTokenRecord(null);
    }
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

  async function ensureFreshAccessToken() {
    const existing = getAccessToken();
    if (existing) {
      return { ok: true, accessToken: existing };
    }
    const proxyUrl = getAuthProxyUrl();
    const record = readTokenRecord();
    if (!proxyUrl || !record || !record.refreshBlob) {
      return {
        ok: false,
        error: 'UNAUTHORIZED',
        needsReauth: true,
        message: 'Google 授權已過期，請重新連結 Google 帳號',
      };
    }

    if (inflightRefresh) {
      return inflightRefresh;
    }

    inflightRefresh = (async () => {
      try {
        const res = await fetchImpl(`${proxyUrl}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshBlob: record.refreshBlob }),
        });
        const data = await res.json().catch(() => ({}));

        if (res.ok && data.ok && data.accessToken) {
          const expiresInSec = Math.max(60, Number(data.expiresIn) || 3600);
          const expiresAt = clock() + expiresInSec * 1000;
          writeTokenRecord({
            accessToken: data.accessToken,
            expiresAt,
            scope: typeof data.scope === 'string' && data.scope ? data.scope : record.scope || '',
            refreshBlob:
              typeof data.refreshBlob === 'string' && data.refreshBlob
                ? data.refreshBlob
                : record.refreshBlob,
          });
          return { ok: true, accessToken: data.accessToken, expiresAt };
        }

        if (res.status === 401 || data.error === 'INVALID_GRANT') {
          writeTokenRecord(null);
          return {
            ok: false,
            error: 'INVALID_GRANT',
            needsReauth: true,
            message: data.message || 'Google 授權已失效，請重新連結帳號',
          };
        }

        return {
          ok: false,
          retryable: true,
          error: data.error || 'REFRESH_FAILED',
          message: data.message || '靜默更新授權失敗，稍後將自動重試',
        };
      } catch {
        return {
          ok: false,
          offline: true,
          retryable: true,
          error: 'NETWORK_ERROR',
          message: '網路連線失敗，暫無法更新授權',
        };
      } finally {
        inflightRefresh = null;
      }
    })();

    return inflightRefresh;
  }

  function requestViaCodeClient({ oauth2, clientId, proxyUrl, prompt = '', loginHint = '' }) {
    return new Promise((resolve) => {
      let settled = false;
      const done = (result) => {
        if (settled) return;
        settled = true;
        resolve(result);
      };

      try {
        const selectAccount = prompt === 'select_account';
        const client = oauth2.initCodeClient({
          client_id: clientId,
          scope: GOOGLE_OAUTH_SCOPES.join(' '),
          ux_mode: 'popup',
          ...(selectAccount ? { select_account: true } : {}),
          ...(!selectAccount && loginHint ? { hint: loginHint } : {}),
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
            if (!resp.code) {
              done({
                ok: false,
                error: 'EMPTY_CODE',
                message: '未取得 Google 授權碼，請重新嘗試',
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
            try {
              const exRes = await fetchImpl(`${proxyUrl}/auth/exchange`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: resp.code }),
              });
              const data = await exRes.json().catch(() => ({}));
              if (!exRes.ok || !data.ok || !data.accessToken) {
                done({
                  ok: false,
                  error: data.error || 'EXCHANGE_FAILED',
                  message: data.message || '授權碼交換失敗，請確認 Auth Proxy 設定',
                });
                return;
              }
              const grantedScope = data.scope || resp.scope || '';
              if (!hasRequiredScopes(null, { scope: grantedScope })) {
                done({
                  ok: false,
                  error: 'INSUFFICIENT_SCOPE',
                  message: '請勾選 Google 試算表與檔案存取權限才能自動建表與同步',
                });
                return;
              }
              const expiresInSec = Math.max(60, Number(data.expiresIn) || 3600);
              const expiresAt = clock() + expiresInSec * 1000;
              const prevBlob = readTokenRecord()?.refreshBlob || '';
              const nextBlob =
                typeof data.refreshBlob === 'string' && data.refreshBlob
                  ? data.refreshBlob
                  : prevBlob;
              writeTokenRecord({
                accessToken: data.accessToken,
                expiresAt,
                scope: grantedScope,
                refreshBlob: nextBlob,
              });
              const shouldFetchEmail =
                !grantedScope ||
                grantedScope.includes('userinfo.email') ||
                grantedScope.includes('email');
              const email = shouldFetchEmail ? await fetchUserEmail(data.accessToken) : '';
              done({
                ok: true,
                accessToken: data.accessToken,
                expiresAt,
                email,
                persistent: Boolean(nextBlob),
              });
            } catch {
              done({
                ok: false,
                offline: true,
                error: 'NETWORK_ERROR',
                message: '無法連線至 Auth Proxy，請檢查網路與 Proxy 網址',
              });
            }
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
        client.requestCode();
      } catch (err) {
        done({
          ok: false,
          error: 'AUTH_EXCEPTION',
          message: err?.message || '無法啟動 Google 授權視窗',
        });
      }
    });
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
    if (!oauth2) {
      return Promise.resolve({
        ok: false,
        error: 'GIS_UNAVAILABLE',
        message: 'Google 登入元件尚未載入，請確認網路連線後再試',
      });
    }

    const proxyUrl = getAuthProxyUrl();
    if (proxyUrl && typeof oauth2.initCodeClient === 'function') {
      return requestViaCodeClient({ oauth2, clientId, proxyUrl, prompt, loginHint });
    }

    if (typeof oauth2.initTokenClient !== 'function') {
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
              refreshBlob: '',
            });
            const grantedScopes = typeof resp.scope === 'string' ? resp.scope : '';
            const shouldFetchEmail =
              !grantedScopes ||
              grantedScopes.includes('userinfo.email') ||
              grantedScopes.includes('email');
            const email = shouldFetchEmail ? await fetchUserEmail(resp.access_token) : '';
            done({
              ok: true,
              accessToken: resp.access_token,
              expiresAt,
              email,
              persistent: false,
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
    const record = readTokenRecord();
    const token = record?.accessToken || '';
    const refreshBlob = record?.refreshBlob || '';
    const proxyUrl = getAuthProxyUrl();

    if (proxyUrl && refreshBlob) {
      try {
        void fetchImpl(`${proxyUrl}/auth/revoke`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshBlob }),
        }).catch(() => {});
      } catch {}
    }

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
    getAuthProxyUrl,
    getAccessToken,
    hasValidToken,
    canSilentRefresh,
    hasUsableSession,
    getAuthState,
    ensureFreshAccessToken,
    requestAccessToken,
    markTokenExpired,
    signOut,
  };
}
