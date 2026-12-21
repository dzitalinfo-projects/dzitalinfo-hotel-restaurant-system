import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const TABS = [
  { key: 'Dashboard', label: 'Home', icon: '⌂' },
  { key: 'OrderFood', label: 'Order Food', icon: '🍴' },
  { key: 'BookRooms', label: 'Book Rooms', icon: '🛏' },
  { key: 'History', label: 'My History', icon: '🕒' },
];

export default function Footer({ activeRoute, onNavigate, theme }) {
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.surface, borderTopColor: theme.border },
      ]}
    >
      {TABS.map((tab) => {
        const isActive = activeRoute === tab.key;
        const color = isActive ? theme.primary : theme.textSecondary;

        return (
          <TouchableOpacity
            key={tab.key}
            onPress={() => onNavigate(tab.key)}
            style={styles.tabItem}
          >
            <Text style={[styles.icon, { color }]}>{tab.icon}</Text>
            <Text style={[styles.label, { color, fontWeight: isActive ? '700' : '500' }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 62,
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingBottom: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 18,
    marginBottom: 2,
  },
  label: {
    fontSize: 11,
  },
});