import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { spacing } from '../../theme/theme';
import { buildRestUrl } from '../../config/apiConfig';

const STATIC_ACTIVITIES = [
  {
    id: 'stay-1',
    type: 'room',
    categoryLabel: 'Active Stay',
    title: 'Room 304 – Deluxe King',
    subtitle: 'Dec 10 – Dec 14',
    detail: 'Room Charges: $540.00 • Active',
    status: 'CURRENT STAY',
    badgeType: 'info',
  },
  {
    id: 'stay-2',
    type: 'room',
    categoryLabel: 'Past Stay',
    title: 'Room 102 – Standard Queen',
    subtitle: 'Oct 12 – Oct 15 • Paid $360.00',
    detail: '',
    status: 'COMPLETED',
    badgeType: 'success',
  },
];

function digitsOnly(val) {
  return String(val || '').replace(/\D/g, '');
}

function last10(val) {
  const d = digitsOnly(val);
  return d.length > 10 ? d.slice(-10) : d;
}

function normalizeOrderStatus(rows) {
  const statuses = rows.map((r) => String(r?.kot_status || r?.status || '').toLowerCase());
  const hasBill = rows.some((r) => Boolean(r?.bill_no || r?.invoice_no));
  const running = rows.map((r) => Number(r?.kot_running_status ?? 1));

  if (statuses.some((s) => s.includes('cancel') || s.includes('void'))) {
    return { label: 'CANCELLED', badgeType: 'danger' };
  }
  if (
    hasBill ||
    statuses.some((s) => s.includes('deliver') || s.includes('complete') || s.includes('paid'))
  ) {
    return { label: 'DELIVERED', badgeType: 'success' };
  }
  if (statuses.some((s) => s.includes('accept') || s.includes('prepar') || s.includes('cook'))) {
    return { label: 'ACCEPTED', badgeType: 'info' };
  }
  if (running.every((n) => n === 0)) {
    return { label: 'COMPLETED', badgeType: 'success' };
  }
  return { label: 'PENDING', badgeType: 'warning' };
}

function groupKotRowsToOrders(rows, cleanMobile, localOrders = []) {
  const list = Array.isArray(rows) ? rows : [];
  const target10 = last10(cleanMobile);
  const localRefs = new Set(
    (localOrders || []).map((o) => String(o?.orderRef || '')).filter(Boolean)
  );

  const hasAnyMobileOnRows = list.some((r) =>
    Boolean(last10(r?.mobile || r?.customer_mobile || r?.phone))
  );

  const filtered = list.filter((row) => {
    const ref = String(row?.order_ref || '');
    if (localRefs.has(ref)) return true;
    if (!target10 || !hasAnyMobileOnRows) return true;
    const row10 = last10(row?.mobile || row?.customer_mobile || row?.phone);
    return row10 === target10;
  });

  const groups = new Map();
  for (const row of filtered) {
    const key = String(row?.order_ref || row?.kot_no || row?.id || Math.random());
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }

  const remoteOrders = Array.from(groups.entries()).map(([key, items]) => {
    const first = items[0] || {};
    const statusInfo = normalizeOrderStatus(items);
    const subtitle = items
      .map(
        (it) =>
          `${it.item_name || it.name || 'Item'} x${Number(it.item_qty ?? it.qty ?? 1)}`
      )
      .join(', ');
    const total = items.reduce(
      (sum, it) =>
        sum + Number(it.item_price ?? it.price ?? 0) * Number(it.item_qty ?? it.qty ?? 1),
      0
    );

    return {
      id: `kot-${key}`,
      orderRef: first.order_ref || key,
      type: 'food',
      categoryLabel: 'Food Order',
      title: `${first.service_type_name || 'Online Order'} • ${first.table_name || 'Self Order'}`,
      subtitle,
      detail: `Ref: ${first.order_ref || key} • $${total.toFixed(2)}`,
      status: statusInfo.label,
      badgeType: statusInfo.badgeType,
      rawItems: items,
    };
  });

  const remoteRefs = new Set(remoteOrders.map((o) => String(o.orderRef)));
  const fallbackLocal = (localOrders || [])
    .filter((o) => o?.orderRef && !remoteRefs.has(String(o.orderRef)))
    .map((o) => ({
      id: `local-${o.orderRef}`,
      orderRef: o.orderRef,
      type: 'food',
      categoryLabel: 'Food Order',
      title: `${o.serviceTypeName || 'Online Order'} • ${o.tableName || 'Self Order'}`,
      subtitle: (o.items || [])
        .map(
          (it) =>
            `${it.name || it.item_name || 'Item'} x${Number(it.qty ?? it.item_qty ?? 1)}`
        )
        .join(', '),
      detail: `Ref: ${o.orderRef} • $${Number(o.totalAmount || 0).toFixed(2)}`,
      status: o.status || 'PENDING',
      badgeType: 'warning',
      rawItems: o.items || [],
    }));

  return [...fallbackLocal, ...remoteOrders];
}

export default function HistoryScreen({
  theme,
  branch = '',
  mobile = '',
  localOrders = [],
  onReorder,
}) {
  const [filter, setFilter] = useState('all');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const hasLoadedRef = useRef(false);
  const cleanMobile = useMemo(() => digitsOnly(mobile), [mobile]);

  const fetchOrders = useCallback(
    async (isPull = false) => {
      if (isPull) setRefreshing(true);
      else if (!hasLoadedRef.current) setLoading(true);
      setError('');

      try {
        const url = buildRestUrl({
          transac: 'get_today_kots',
          ...(branch ? { branch } : {}),
          ...(cleanMobile ? { mobile: cleanMobile } : {}),
        });

        const res = await fetch(url);
        const text = (await res.text()).trim();

        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`);
        }

        let parsed = [];
        if (text) {
          try {
            parsed = JSON.parse(text);
          } catch {
            throw new Error(`Invalid JSON from server: ${text.slice(0, 120)}`);
          }
        }

        const rows = Array.isArray(parsed)
          ? parsed
          : parsed?.data || parsed?.records || parsed?.kots || [];

        setOrders(groupKotRowsToOrders(rows, cleanMobile, localOrders));
        hasLoadedRef.current = true;
      } catch (err) {
        setError(err?.message || 'Could not refresh order status');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [branch, cleanMobile, localOrders]
  );

  useEffect(() => {
    fetchOrders(false);
    const timer = setInterval(() => {
      fetchOrders(true);
    }, 8000);
    return () => clearInterval(timer);
  }, [fetchOrders]);

  const displayOrders = useMemo(() => {
    if (orders.length > 0) return orders;
    return groupKotRowsToOrders([], cleanMobile, localOrders);
  }, [orders, cleanMobile, localOrders]);

  const combined = useMemo(() => {
    const list = [...displayOrders, ...STATIC_ACTIVITIES];
    if (filter === 'food') return list.filter((item) => item.type === 'food');
    if (filter === 'room') return list.filter((item) => item.type === 'room');
    return list;
  }, [displayOrders, filter]);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => fetchOrders(true)} />
      }
    >
      {/* Filter Tabs */}
      <View style={styles.tabRow}>
        {[
          { key: 'all', label: 'All' },
          { key: 'food', label: 'Restaurant Orders' },
          { key: 'room', label: 'Room Bookings' },
        ].map((tab) => {
          const active = filter === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setFilter(tab.key)}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Text
                style={{
                  color: active ? theme.primaryText : theme.text,
                  fontSize: 12,
                  fontWeight: '600',
                }}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {error ? (
        <Text style={[styles.errorText, { color: '#DC2626' }]}>{error}</Text>
      ) : null}

      {loading && displayOrders.length === 0 ? (
        <ActivityIndicator size="large" color={theme.primary} style={{ marginVertical: 20 }} />
      ) : null}

      {combined.map((item) => {
        const badgeBg =
          item.badgeType === 'info'
            ? theme.badgeInfoBg
            : item.badgeType === 'success'
              ? theme.badgeSuccessBg
              : item.badgeType === 'danger'
                ? '#FEE2E2'
                : '#FEF3C7';
        const badgeText =
          item.badgeType === 'info'
            ? theme.badgeInfoText
            : item.badgeType === 'success'
              ? theme.badgeSuccessText
              : item.badgeType === 'danger'
                ? '#B91C1C'
                : '#92400E';

        return (
          <View
            key={item.id}
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.cardHeader}>
              <Text style={[styles.catLabel, { color: theme.textSecondary }]}>
                {item.categoryLabel}
              </Text>
              <View style={[styles.badge, { backgroundColor: badgeBg }]}>
                <Text style={[styles.badgeText, { color: badgeText }]}>
                  {item.status}
                </Text>
              </View>
            </View>

            <Text style={[styles.title, { color: theme.text }]}>{item.title}</Text>
            <Text style={[styles.sub, { color: theme.textSecondary }]}>
              {item.subtitle}
            </Text>
            {item.detail ? (
              <Text style={[styles.detail, { color: theme.textSecondary }]}>
                {item.detail}
              </Text>
            ) : null}

            {item.type === 'food' && onReorder ? (
              <TouchableOpacity
                onPress={() => onReorder(item)}
                style={[styles.reorderBtn, { borderColor: theme.border }]}
              >
                <Text style={[styles.reorderText, { color: theme.text }]}>
                  Reorder / Receipt
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, paddingBottom: 40 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  tabBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  errorText: { fontSize: 12, fontWeight: '600', marginBottom: 10 },
  card: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: spacing.sm + 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  catLabel: { fontSize: 11, fontWeight: '600' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 10, fontWeight: '700' },
  title: { fontSize: 15, fontWeight: '800', marginTop: 2 },
  sub: { fontSize: 13, marginTop: 2 },
  detail: { fontSize: 12, marginTop: 4 },
  reorderBtn: {
    marginTop: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  reorderText: { fontSize: 12, fontWeight: '600' },
});