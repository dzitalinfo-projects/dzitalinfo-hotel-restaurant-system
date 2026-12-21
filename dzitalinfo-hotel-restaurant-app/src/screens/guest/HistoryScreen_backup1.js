import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { spacing } from '../../theme/theme';

const ACTIVITIES = [
  {
    id: '1',
    type: 'room',
    categoryLabel: 'Active Stay',
    title: 'Room 304 – Deluxe King',
    subtitle: 'Dec 10 – Dec 14',
    detail: 'Room Charges: $540.00 • Active',
    status: 'CURRENT STAY',
    badgeType: 'info',
  },
  {
    id: '2',
    type: 'food',
    categoryLabel: 'Food Order',
    title: 'Order #2042 – Room Service',
    subtitle: 'Club Sandwich x1, Coffee x1',
    detail: 'Today, 1:15 PM • Paid $18.50',
    status: 'DELIVERED',
    badgeType: 'success',
  },
  {
    id: '3',
    type: 'food',
    categoryLabel: 'Food Order',
    title: 'Table 8 – Lunch Dining',
    subtitle: 'Salmon Fillet x2, Ice Tea x2',
    detail: 'Dec 09, 2:45 PM • Paid $62.00',
    status: 'COMPLETED',
    badgeType: 'success',
  },
  {
    id: '4',
    type: 'room',
    categoryLabel: 'Past Stay',
    title: 'Room 102 – Standard Queen',
    subtitle: 'Oct 12 – Oct 15 • Paid $360.00',
    detail: '',
    status: 'COMPLETED',
    badgeType: 'success',
  },
];

export default function HistoryScreen({ theme }) {
  const [filter, setFilter] = useState('all');

  const filtered = ACTIVITIES.filter((item) => {
    if (filter === 'food') return item.type === 'food';
    if (filter === 'room') return item.type === 'room';
    return true;
  });

  return (
    <ScrollView contentContainerStyle={styles.container}>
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

      {filtered.map((item) => {
        const badgeBg =
          item.badgeType === 'info' ? theme.badgeInfoBg : theme.badgeSuccessBg;
        const badgeText =
          item.badgeType === 'info'
            ? theme.badgeInfoText
            : theme.badgeSuccessText;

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

            {item.id === '2' && (
              <TouchableOpacity
                onPress={() => alert('Reordering Order #2042...')}
                style={[styles.reorderBtn, { borderColor: theme.border }]}
              >
                <Text style={[styles.reorderText, { color: theme.text }]}>
                  Reorder / Receipt
                </Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  tabBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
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