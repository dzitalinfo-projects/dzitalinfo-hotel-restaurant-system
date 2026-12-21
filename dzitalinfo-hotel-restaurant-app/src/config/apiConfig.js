const ENV_API_BASE =
  typeof process !== 'undefined'
    ? process.env?.EXPO_PUBLIC_API_BASE || process.env?.REACT_APP_API_BASE
    : '';

const ENV_AUTH_API_BASE =
  typeof process !== 'undefined'
    ? process.env?.EXPO_PUBLIC_AUTH_API_BASE || process.env?.REACT_APP_AUTH_API_BASE
    : '';

const ENV_UPLOADS_BASE =
  typeof process !== 'undefined'
    ? process.env?.EXPO_PUBLIC_UPLOADS_BASE || process.env?.REACT_APP_UPLOADS_BASE
    : '';

const ENV_CLIENT_CODE =
  typeof process !== 'undefined'
    ? process.env?.EXPO_PUBLIC_CLIENT_CODE || process.env?.REACT_APP_CLIENT_CODE
    : '';

export const LIVE_API_BASE =
  'https://dzitalinfo-products.com/dzitalinfo-hotel-restaurant-system/dzitalinfo-hotel-restaurant-system-api/api.php';
export const AUTH_API_BASE = 'https://mvinnhotel.in/mvinnhotel-api';
export const LIVE_UPLOADS_BASE =
  'https://dzitalinfo-products.com/dzitalinfo-hotel-restaurant-system/dzitalinfo-hotel-restaurant-system-api/uploads';

export const LOCAL_API_BASE =
  'http://localhost/dzitalinfo-hotel-restaurant-system-api/api.php';
export const LOCAL_UPLOADS_BASE =
  'http://localhost/dzitalinfo-hotel-restaurant-system-api/uploads';

export const API_CONFIG = {
  apiBase: ENV_API_BASE || LIVE_API_BASE,
  authApiBase: ENV_AUTH_API_BASE || AUTH_API_BASE,
  uploadsBase: ENV_UPLOADS_BASE || LIVE_UPLOADS_BASE,
  authKey: 'dzital_key',
  authPswd: 'Hibujji@123',
  clientCode: ENV_CLIENT_CODE || 'mpdggnaz_mvinnhotel',
};

export function setClientCode(code) {
  const cleaned = String(code || '').trim();
  if (cleaned) {
    API_CONFIG.clientCode = cleaned;
  }
}

export function getClientCode() {
  return API_CONFIG.clientCode;
}

export function setApiEnvironment(mode) {
  if (mode === 'local') {
    API_CONFIG.apiBase = LOCAL_API_BASE;
    API_CONFIG.authApiBase = 'http://localhost/mvinnhotel-api';
    API_CONFIG.uploadsBase = LOCAL_UPLOADS_BASE;
  } else {
    API_CONFIG.apiBase = LIVE_API_BASE;
    API_CONFIG.authApiBase = AUTH_API_BASE;
    API_CONFIG.uploadsBase = LIVE_UPLOADS_BASE;
  }
}

function resolveEndpoint(baseUrl) {
  const trimmedBase = String(baseUrl || '').trim().replace(/\/+$/, '');
  return trimmedBase.endsWith('.php') ? trimmedBase : `${trimmedBase}/api.php`;
}

export function buildActionUrlFromBase(baseUrl, action, params = {}) {
  const url = new URL(resolveEndpoint(baseUrl));
  url.searchParams.set('action', String(action || '').trim());

  const activeClientCode = params.client_code || API_CONFIG.clientCode;
  if (activeClientCode) {
    url.searchParams.set('client_code', String(activeClientCode).trim());
  }

  Object.entries(params).forEach(([key, value]) => {
    if (key === 'action') return;
    if (value !== undefined && value !== null && String(value) !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

export function buildActionUrl(action, params = {}) {
  return buildActionUrlFromBase(API_CONFIG.authApiBase, action, params);
}

export function buildRestUrlFromBase(baseUrl, params = {}) {
  const url = new URL(resolveEndpoint(baseUrl));

  url.searchParams.set('module', 'rest');
  url.searchParams.set('key', API_CONFIG.authKey);
  url.searchParams.set('pswd', API_CONFIG.authPswd);

  const activeClientCode = params.client_code || API_CONFIG.clientCode;
  if (activeClientCode) {
    url.searchParams.set('client_code', String(activeClientCode).trim());
  }

  Object.entries(params).forEach(([key, value]) => {
    if (key === 'module' || key === 'key' || key === 'pswd') return;
    if (value !== undefined && value !== null && String(value) !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

export function buildRestUrl(params = {}) {
  return buildRestUrlFromBase(API_CONFIG.apiBase, params);
}