import React, { useState } from 'react';
import { themes } from './src/theme/theme';
import { appStyles } from './src/theme/appStyles';
import { getClientCode, setClientCode } from './src/config/apiConfig';
import AppLayout from './src/components/AppLayout';
import LoginScreen from './src/screens/auth/LoginScreen';
import DashboardScreen from './src/screens/admin/DashboardScreen';
import LoginsScreen from './src/screens/admin/LoginsScreen';
import OrderFoodScreen from './src/screens/guest/OrderFoodScreen';
import BookRoomsScreen from './src/screens/guest/BookRoomsScreen';
import HistoryScreen from './src/screens/guest/HistoryScreen';

const ROUTE_TITLES = {
  Dashboard: 'Dashboard',
  Logins: 'Master • Logins',
  OrderFood: 'Order Food & Dining',
  BookRooms: 'Book a Room',
  History: 'History & Activity',
};

export default function App() {
  const [themeMode, setThemeMode] = useState('light');
  const [currentUser, setCurrentUser] = useState(null);
  const [userMobile, setUserMobile] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [branch, setBranch] = useState('');
  const [clientCode, setClientCodeState] = useState(getClientCode() || '');
  const [activeRoute, setActiveRoute] = useState('Dashboard');
  const [recentOrders, setRecentOrders] = useState([]);

  const theme = themes[themeMode];
  const toggleTheme = () =>
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));

  const handleLogin = (payload) => {
    if (typeof payload === 'string') {
      setCurrentUser(payload.trim() || 'Admin');
      setActiveRoute('Dashboard');
      return;
    }

    const nextUser = String(payload?.username || '').trim() || 'Admin';
    const nextClient = String(payload?.clientCode || '').trim();
    const nextMobile = String(payload?.mobile || payload?.phone || '').replace(/\D/g, '');
    const nextName = String(payload?.customerName || payload?.name || payload?.fullName || '').trim();
    const nextBranch = String(payload?.branch || '').trim();

    if (nextClient) {
      setClientCode(nextClient);
      setClientCodeState(nextClient);
    }

    setCurrentUser(nextUser);
    if (nextMobile) setUserMobile(nextMobile);
    if (nextName) setCustomerName(nextName);
    if (nextBranch) setBranch(nextBranch);
    setActiveRoute('Dashboard');
  };

  const handleOrderPlaced = (orderReceipt) => {
    if (!orderReceipt?.orderRef) return;
    setRecentOrders((prev) => {
      const withoutDup = prev.filter((o) => o.orderRef !== orderReceipt.orderRef);
      return [orderReceipt, ...withoutDup];
    });
  };

  const handleReorder = (orderItem) => {
    setActiveRoute('OrderFood');
  };

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} theme={theme} />;
  }

  const renderScreen = () => {
    switch (activeRoute) {
      case 'Logins':
        return <LoginsScreen theme={theme} clientCode={clientCode} />;
      case 'OrderFood':
        return (
          <OrderFoodScreen
            theme={theme}
            branch={branch}
            username={currentUser}
            customerName={customerName || currentUser}
            mobile={userMobile}
            clientCode={clientCode}
            onOrderPlaced={handleOrderPlaced}
          />
        );
      case 'BookRooms':
        return <BookRoomsScreen theme={theme} clientCode={clientCode} />;
      case 'History':
        return (
          <HistoryScreen
            theme={theme}
            branch={branch}
            mobile={userMobile}
            localOrders={recentOrders}
            onReorder={handleReorder}
          />
        );
      case 'Dashboard':
      default:
        return (
          <DashboardScreen
            user={currentUser}
            clientCode={clientCode}
            onNavigate={setActiveRoute}
            theme={theme}
          />
        );
    }
  };

  return (
    <AppLayout
      title={ROUTE_TITLES[activeRoute] || 'Dashboard'}
      activeRoute={activeRoute}
      onNavigate={setActiveRoute}
      onLogout={() => {
        setCurrentUser(null);
        setRecentOrders([]);
      }}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      {renderScreen()}
    </AppLayout>
  );
}