import React, { useState } from 'react';
import { SafeAreaView, View, StyleSheet, StatusBar } from 'react-native';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

export default function AppLayout({
  title,
  activeRoute,
  onNavigate,
  onLogout,
  theme,
  onToggleTheme,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar
        barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'}
      />

      <Header
        title={title}
        onToggleSidebar={() => setSidebarOpen(true)}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <Sidebar
        visible={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeRoute={activeRoute}
        onNavigate={onNavigate}
        onLogout={onLogout}
        theme={theme}
      />

      <View style={[styles.content, { backgroundColor: theme.background }]}>
        {children}
      </View>

      <Footer
        activeRoute={activeRoute}
        onNavigate={onNavigate}
        theme={theme}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});