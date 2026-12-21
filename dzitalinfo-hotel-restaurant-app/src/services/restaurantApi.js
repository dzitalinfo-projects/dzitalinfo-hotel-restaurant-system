import { buildRestUrl } from '../config/apiConfig';
import { checkMobile, registerCustomer } from './authService';

function extractList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.groups)) return payload.groups;
  if (Array.isArray(payload?.registrations)) return payload.registrations;
  return [];
}

async function fetchJsonPayload(params, options = {}) {
  const url = buildRestUrl(params);
  const res = await fetch(url, options);
  const text = await res.text();

  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    parsed = { message: text };
  }

  if (!res.ok) {
    const serverMsg =
      parsed && typeof parsed === 'object'
        ? parsed.error || parsed.message || ''
        : '';
    const err = new Error(
      serverMsg
        ? `Request failed (${res.status}): ${serverMsg}`
        : `Request failed (${res.status})`
    );
    err.status = res.status;
    err.data = parsed;
    throw err;
  }

  return parsed;
}

async function fetchJsonArray(params) {
  const parsed = await fetchJsonPayload(params);
  return extractList(parsed);
}

export async function lookupRegistrationByMobile(mobile) {
  const result = await checkMobile(mobile);
  return result.exists ? result.user || { mobile } : null;
}

export async function registerUser({ fullName, mobile }) {
  const cleanName = String(fullName || '').trim();
  const created = await registerCustomer(cleanName, mobile);

  if (!created.success) {
    const err = new Error(created.message || 'Registration failed');
    err.status = created.status;
    throw err;
  }

  const user = created.user || {};
  return {
    fullName: user.name || user.full_name || cleanName,
    mobile: user.mobile || mobile,
    raw: created,
  };
}

export async function getCategories({ branch = '' } = {}) {
  try {
    const rows = await fetchJsonArray({
      transac: 'get',
      table: 'groups',
      condition: branch ? 'get_active_groups' : '',
      branch,
    });

    return rows
      .map((entry) => {
        if (typeof entry === 'string') return entry.trim();
        return String(
          entry?.item_name ?? entry?.group_name ?? entry?.category ?? entry?.name ?? ''
        ).trim();
      })
      .filter(Boolean);
  } catch (err) {
    if (branch) {
      const fallbackRows = await fetchJsonArray({
        transac: 'get',
        table: 'groups',
      });
      return fallbackRows
        .map((entry) => {
          if (typeof entry === 'string') return entry.trim();
          return String(
            entry?.item_name ?? entry?.group_name ?? entry?.category ?? entry?.name ?? ''
          ).trim();
        })
        .filter(Boolean);
    }
    throw err;
  }
}

export async function getMenuItems({ branch = '' } = {}) {
  try {
    const rows = await fetchJsonArray({
      transac: 'get',
      table: 'items',
      condition: branch ? 'get_active_items' : '',
      branch,
    });
    return normalizeItems(rows);
  } catch (err) {
    if (branch) {
      const fallbackRows = await fetchJsonArray({
        transac: 'get',
        table: 'items',
      });
      return normalizeItems(fallbackRows);
    }
    throw err;
  }
}


export async function getActiveTables({ branch = '', clientCode = '' } = {}) {
  if (!branch) return [];

  const params = {
    transac: 'get',
    table: 'get_active_table',
    condition: 'get_status_active_tables',
    branch,
  };
  if (clientCode) params.client_code = String(clientCode).trim();

  const rows = await fetchJsonArray(params);
  return rows
    .filter((t) => String(t?.online_order ?? '0') === '1')
    .map((t, idx) => ({
      id: String(t?.id ?? idx + 1),
      name: String(t?.table_name ?? '').trim(),
      status: t?.table_booked_status === '1' ? 'Occupied' : 'Available',
      service_type_name: String(t?.service_type_name ?? 'Dine In').trim() || 'Dine In',
    }))
    .filter((t) => t.name);
}

function normalizeItems(rows) {
  return rows.map((item, idx) => ({
    ...item,
    id: String(item?.id ?? item?.item_id ?? idx),
    name: String(item?.item_name ?? item?.name ?? 'Dish').trim(),
    category: String(
      item?.group ?? item?.group_name ?? item?.category ?? 'General'
    ).trim(),
    price: Number(item?.item_price ?? item?.price ?? 0),
    time: String(item?.prep_time ?? item?.time ?? '15–20 min'),
  }));
}

export async function submitOrder({
  branch = '',
  username = 'staff1',
  tableName = 'Table 1',
  serviceTypeName = 'Dine In',
  mobile = '',
  customerName = '',
  clientCode = '',
  selfOrder = false,
  cartItems = [],
}) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const orderRef = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}${Math.floor(10 + Math.random() * 90)}`;
  const cleanMobile = String(mobile || '').replace(/\D/g, '');
  const cleanName = String(customerName || '').trim();
  const cleanClientCode = String(clientCode || '').trim();

  const queryParams = {
    transac: 'insert_kot',
    order_ref: orderRef,
    branch,
    username,
  };

  if (cleanMobile) queryParams.mobile = cleanMobile;
  if (cleanName) queryParams.customer_name = cleanName;
  if (cleanClientCode) queryParams.client_code = cleanClientCode;
  // Intentionally omit self_order & otp_token for already-logged-in app users

  const url = buildRestUrl(queryParams);

  const payload = cartItems.map((item) => ({
    table_name: item.table_name || tableName,
    group_name: item.group_name || item.category || item.group || '',
    item_name: item.item_name || item.name,
    item_qty: Number(item.qty ?? item.item_qty ?? 1),
    item_price: Number(item.price ?? item.item_price ?? 0),
    remark_prod: item.remark_prod || item.remark || '',
    branch: item.branch || branch,
    service_type_name: item.service_type_name || serviceTypeName,
    ...(cleanMobile ? { mobile: cleanMobile } : {}),
    ...(cleanName ? { customer_name: cleanName } : {}),
  }));

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const result = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(result?.message || result?.error || `Order failed (${res.status})`);
  }
  if (
    result?.status &&
    !['success', 'ok', 'inserted'].includes(String(result.status).toLowerCase())
  ) {
    throw new Error(result?.message || `Order failed (${result.status})`);
  }

  return { ...result, orderRef };
}