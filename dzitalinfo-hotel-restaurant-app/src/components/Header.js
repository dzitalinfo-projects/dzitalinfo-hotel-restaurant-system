import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { spacing } from '../theme/theme';

export default function Header({ title, onToggleSidebar, theme, onToggleTheme }) {
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.surface, borderBottomColor: theme.border },
      ]}
    >
      <View style={styles.leftGroup}>
        <TouchableOpacity
          onPress={onToggleSidebar}
          style={[styles.iconBtn, { backgroundColor: theme.surfaceAlt }]}
          accessibilityLabel="Open menu"
        >
          <Text style={[styles.iconText, { color: theme.text }]}>☰</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <TouchableOpacity
        onPress={onToggleTheme}
        style={[
          styles.themeBtn,
          { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.themeText, { color: theme.text }]}>
          {theme.mode === 'light' ? '🌙 Dark' : '☀️ Light'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 58,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 4,
  },
  iconText: {
    fontSize: 18,
    fontWeight: '700',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  themeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  themeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});