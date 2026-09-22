import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

import { CartProvider } from './context/CartContext';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import ChatBox from './components/ChatBox';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';

import Home from './pages/user/Home';
import Menu from './pages/user/Menu';
import Cart from './pages/user/Cart';
import Checkout from './pages/user/Checkout';
import MyOrders from './pages/user/MyOrders';
import AboutUs from './pages/user/AboutUs';
import ContactUs from './pages/user/ContactUs';
import PaymentSuccess from './pages/user/PaymentSuccess';
import PaymentFailure from './pages/user/PaymentFailure';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import MenuManagement from './pages/admin/MenuManagement';
import AdminOrders from './pages/admin/AdminOrders';
import Settings from './pages/admin/Settings';

const CustomerLayout = ({ children }) => (
  <div className="flex flex-col min-h-screen">
    <Navigation />
    <div className="flex-1">{children}</div>
    <Footer />
    <ChatBox />
  </div>
);

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/" element={
            <ProtectedRoute><CustomerLayout><Home /></CustomerLayout></ProtectedRoute>
          } />
          <Route path="/menu" element={
            <ProtectedRoute><CustomerLayout><Menu /></CustomerLayout></ProtectedRoute>
          } />
          <Route path="/cart" element={
            <ProtectedRoute><CustomerLayout><Cart /></CustomerLayout></ProtectedRoute>
          } />
          <Route path="/checkout" element={
            <ProtectedRoute><CustomerLayout><Checkout /></CustomerLayout></ProtectedRoute>
          } />
          <Route path="/my-orders" element={
            <ProtectedRoute><CustomerLayout><MyOrders /></CustomerLayout></ProtectedRoute>
          } />
          <Route path="/about-us" element={
            <ProtectedRoute><CustomerLayout><AboutUs /></CustomerLayout></ProtectedRoute>
          } />
          <Route path="/contact-us" element={
            <ProtectedRoute><CustomerLayout><ContactUs /></CustomerLayout></ProtectedRoute>
          } />
          <Route path="/payment/success" element={
            <ProtectedRoute><CustomerLayout><PaymentSuccess /></CustomerLayout></ProtectedRoute>
          } />
          <Route path="/payment/failure" element={
            <ProtectedRoute><CustomerLayout><PaymentFailure /></CustomerLayout></ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute requireAdmin><AdminLayout /></ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="menu" element={<MenuManagement />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
