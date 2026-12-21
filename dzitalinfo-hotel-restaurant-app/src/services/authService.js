import { buildActionUrl, getClientCode } from '../config/apiConfig';

export function normalizeMobile(mobile) {
  return String(mobile || '').replace(/\D/g, '').slice(-10);
}

async function postAction(action, payload = {}) {
  const url = buildActionUrl(action);
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      client_code: payload.client_code || getClientCode(),
    }),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  return {
    ok: response.ok,
    status: response.status,
    data,
  };
}

export async function checkMobile(mobile) {
  const cleanMobile = normalizeMobile(mobile);
  if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
    return {
      exists: false,
      user: null,
      status: 400,
      message: 'Please enter a valid 10-digit mobile number.',
    };
  }

  try {
    const { ok, status, data } = await postAction('check_mobile', {
      mobile: cleanMobile,
    });

    if (!ok) {
      return {
        exists: false,
        user: null,
        status,
        message:
          data?.message ||
          'Mobile number not found in registrations. Please register with your full name.',
      };
    }

    return {
      exists: Boolean(data?.exists),
      user: data?.user || null,
      status,
      message: data?.message || '',
    };
  } catch {
    return {
      exists: false,
      user: null,
      status: 0,
      message: 'Network error while checking mobile number.',
    };
  }
}

export async function registerCustomer(name, mobile) {
  const cleanName = String(name || '').trim();
  const cleanMobile = normalizeMobile(mobile);

  if (!cleanName || !/^[6-9]\d{9}$/.test(cleanMobile)) {
    return {
      success: false,
      user: null,
      status: 400,
      message: 'Full name and a valid 10-digit mobile number are required.',
    };
  }

  try {
    const { ok, status, data } = await postAction('register', {
      name: cleanName,
      mobile: cleanMobile,
    });

    return {
      success: Boolean(ok && data?.success),
      user: data?.user || null,
      status,
      message:
        data?.message ||
        (status === 409
          ? 'Mobile number already registered.'
          : 'Registration failed.'),
    };
  } catch {
    return {
      success: false,
      user: null,
      status: 0,
      message: 'Network error while registering.',
    };
  }
}