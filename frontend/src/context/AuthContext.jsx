import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ Load user from token
  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    const expiry = localStorage.getItem('admin_expiry');

    if (token || expiry) {
      if (Date.now() > expiry) {
        // ❌ Session expired
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_expiry');
        setUser(null);
        setLoading(false);
        return;
      }

      authAPI.me()
        .then(res => {
          setUser({
            ...res.data,
            isAdmin:
              res.data.is_admin ||
              res.data.isAdmin ||
              res.data.isadmin
          });
        })
        .catch(() => {
          localStorage.removeItem('admin_token');
          localStorage.removeItem('admin_expiry');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // ✅ LOGIN FIXED
  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });

    console.log("LOGIN RESPONSE:", JSON.stringify(res.data, null, 2)); // DEBUG

    const expiryTime = Date.now() + 60 * 60 * 1000; // 1 hour

    localStorage.setItem('admin_token', res.data.token);
    localStorage.setItem('admin_expiry', expiryTime);

    setUser({
      ...res.data.user,
      isAdmin:
        res.data.user.is_admin ||
        res.data.user.isAdmin ||
        res.data.user.isadmin   // ✅ ADD THIS
    });

    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_expiry');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAdmin: user?.isAdmin // ✅ THIS FIXES YOUR ISSUE
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);