// frontend/src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminLayout from './components/admin/AdminLayout';
import CustomerPortal from './pages/customer/CustomerPortal';
import {
  AdminLogin, AdminDashboard, AdminMenu,
  AdminCategories, AdminPackages, AdminEnquiries, AdminSettings
} from './pages/admin/AdminPages';
import './styles/globals.css';
import CustomerAuth from './pages/customer/CustomerLogin';
import Success from './components/Success';
import Cancel from './components/Cancel';
function ProtectedRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();

  console.log("AUTH DEBUG:", { user, isAdmin, loading });

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <span className="spinner" style={{ width: 36, height: 36, borderWidth: 4 }} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

function AdminRoutes() {
  return (
    <ProtectedRoute>
      <AdminLayout>
        <Routes>
          <Route index element={<AdminDashboard />} />
          <Route path="menu" element={<AdminMenu />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="packages" element={<AdminPackages />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
          <Route path="settings" element={<AdminSettings />} />
        </Routes>
      </AdminLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { fontFamily: 'DM Sans, sans-serif', fontSize: '0.88rem' },
            success: { iconTheme: { primary: '#E8861A', secondary: '#fff' } },
          }}
        />
        <Routes>
          {/* Customer Portal */}
          <Route path="/" element={<CustomerPortal />} />
          <Route path="/customer/auth" element={<CustomerAuth />} />
          {/* Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/*" element={<AdminRoutes />} />

          {/* Fallback */}
          <Route path="/success" element={<Success />} />
          <Route path="/cancel" element={<Cancel />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
