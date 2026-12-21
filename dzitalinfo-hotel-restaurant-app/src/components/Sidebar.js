import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import { spacing } from '../theme/theme';

export default function Sidebar({
  visible,
  onClose,
  activeRoute,
  onNavigate,
  onLogout,
  theme,
}) {
  const [masterExpanded, setMasterExpanded] = useState(true);

  const handleSelect = (route) => {
    onNavigate(route);
    onClose();
  };

  const renderMenuItem = (label, route, indent = false) => {
    const isActive = activeRoute === route;
    return (
      <TouchableOpacity
        key={route}
        onPress={() => handleSelect(route)}
        style={[
          styles.menuItem,
          indent && styles.indentedItem,
          isActive && { backgroundColor: theme.primary },
        ]}
      >
        <Text
          style={[
            styles.menuText,
            { color: isActive ? theme.primaryText : theme.text },
          ]}
        >
          {indent ? `↳  ${label}` : label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View
          style={[
            styles.drawer,
            { backgroundColor: theme.surface, borderRightColor: theme.border },
          ]}
        >
          {/* Drawer Header */}
          <View style={[styles.drawerHeader, { borderBottomColor: theme.border }]}>
            <Text style={[styles.brandTitle, { color: theme.text }]}>
              Dzitalinfo Restaurant
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={[styles.closeBtn, { color: theme.textSecondary }]}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Menu Section */}
          <View style={styles.menuList}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              MENU
            </Text>

            {renderMenuItem('Dashboard', 'Dashboard')}

            {/* Master Expandable Parent */}
            <TouchableOpacity
              onPress={() => setMasterExpanded(!masterExpanded)}
              style={styles.menuItem}
            >
              <Text style={[styles.menuText, { color: theme.text }]}>
                Master {masterExpanded ? '▾' : '▸'}
              </Text>
            </TouchableOpacity>

            {masterExpanded && renderMenuItem('Logins', 'Logins', true)}

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              OPERATIONS
            </Text>
            {renderMenuItem('Order Food', 'OrderFood')}
            {renderMenuItem('Book Rooms', 'BookRooms')}
            {renderMenuItem('My History', 'History')}
          </View>

          {/* Logout Footer */}
          <TouchableOpacity
            onPress={() => {
              onClose();
              onLogout();
            }}
            style={[styles.logoutBtn, { borderTopColor: theme.border }]}
          >
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        {/* Backdrop tap to close */}
        <Pressable style={styles.backdrop} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  drawer: {
    width: 265,
    height: '100%',
    borderRightWidth: 1,
    justifyContent: 'space-between',
  },
  backdrop: {
    flex: 1,
  },
  drawerHeader: {
    height: 58,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  closeBtn: {
    fontSize: 18,
    padding: 4,
  },
  menuList: {
    flex: 1,
    padding: spacing.md,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
    marginTop: spacing.xs,
  },
  menuItem: {
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginVertical: 2,
  },
  indentedItem: {
    paddingLeft: 24,
  },
  menuText: {
    fontSize: 15,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: spacing.md,
  },
  logoutBtn: {
    padding: spacing.md,
    borderTopWidth: 1,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 15,
    fontWeight: '700',
  },
});