import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingView from '../components/LoadingView';
import LoadError from '../components/LoadError';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import MainLayout from '../components/MainLayout';

import PhoneEntryScreen from '../screens/auth/PhoneEntryScreen';
import OtpVerifyScreen from '../screens/auth/OtpVerifyScreen';
import HomeScreen from '../screens/home/HomeScreen';
import ShopScreen from '../screens/shop/ShopScreen';
import CartScreen from '../screens/cart/CartScreen';
import OrdersListScreen from '../screens/orders/OrdersListScreen';
import OrderStatusScreen from '../screens/orders/OrderStatusScreen';
import ExpensesScreen from '../screens/expenses/ExpensesScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

export default function AppRoutes() {
  const { isLoading, connectionError, retry, user, logout } = useAuth();

  if (isLoading) {
    return <LoadingView />;
  }

  if (connectionError) {
    return <LoadError message={connectionError} onRetry={retry} />;
  }

  // Not logged in: only the phone/OTP flow is reachable.
  if (!user) {
    return (
      <Routes>
        <Route path="/verify-otp" element={<OtpVerifyScreen />} />
        <Route path="*" element={<PhoneEntryScreen />} />
      </Routes>
    );
  }

  // The backend refuses a buyer login for a seller's number, but an old
  // token could still belong to a seller account.
  if (user.role !== 'buyer') {
    return (
      <div style={{ padding: 16 }}>
        <EmptyState title="This is a seller account" subtitle="Use the seller app with this number, or log in here with a different number." />
        <Button title="Log out" onClick={logout} />
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/shop/:qrToken" element={<ShopScreen />} />
        <Route path="/cart" element={<CartScreen />} />
        <Route path="/orders" element={<OrdersListScreen />} />
        <Route path="/orders/:orderId" element={<OrderStatusScreen />} />
        <Route path="/expenses" element={<ExpensesScreen />} />
        <Route path="/profile" element={<ProfileScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
