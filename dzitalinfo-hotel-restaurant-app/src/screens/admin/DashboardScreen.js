import React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { spacing } from '../../theme/theme';

export default function DashboardScreen({ user, onNavigate, theme }) {
  const stats = [
    { label: 'Active Orders', value: '12' },
    { label: 'Occupied Rooms', value: '18 / 24' },
    { label: 'Today Revenue', value: '$1,420' },
    { label: 'Staff Logins', value: '6' },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={[styles.greeting, { color: theme.text }]}>
        Welcome back, {user || 'Admin'}
      </Text>
      <Text style={[styles.subtext, { color: theme.textSecondary }]}>
        Live summary of restaurant & room operations
      </Text>

      <View style={styles.grid}>
        {stats.map((item) => (
          <View
            key={item.label}
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {item.value}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        Quick Actions
      </Text>
      {[
        { title: 'Order Food & Dining', route: 'OrderFood' },
        { title: 'Book Rooms & Suites', route: 'BookRooms' },
        { title: 'History & Activity', route: 'History' },
        { title: 'Master → Manage Logins', route: 'Logins' },
      ].map((action) => (
        <TouchableOpacity
          key={action.route}
          onPress={() => onNavigate(action.route)}
          style={[
            styles.actionRow,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.actionText, { color: theme.text }]}>
            {action.title}
          </Text>
          <Text style={{ color: theme.primary, fontWeight: '700' }}>Open →</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '800',
  },
  subtext: {
    fontSize: 13,
    marginBottom: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  statCard: {
    width: '48%',
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: spacing.sm + 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  actionRow: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
  },
});