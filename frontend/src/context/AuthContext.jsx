import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/api';
 
export const AuthContext = createContext();
 
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
 
  useEffect(() => {
    checkAuth();
  }, []);
 
  const checkAuth = () => {
    const storedUser = localStorage.getItem('user');
    const storedRole = localStorage.getItem('role');
    if (storedUser && storedRole) {
      setUser(JSON.parse(storedUser));
      setRole(storedRole);
    }
    setLoading(false);
  };
 
  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, role, name, id, phone, dob } = response.data;

      const userRole = role.toLowerCase();

      // For customers, ensure a profile record exists in Customer Service with the SAME Auth ID
      if (userRole === 'customer') {
        try {
          await api.post('/api/customers', {
            id,                    // Auth user's ID — used as Customer PK
            phone: phone || '',
            dob: dob || null,
          }, { headers: { Authorization: `Bearer ${token}` } });
        } catch (custErr) {
          // 409 or already exists — that's fine
          console.log('Customer profile already exists or creation skipped:', custErr.response?.status);
        }
      }

      // Auth ID = Customer ID (same value everywhere)
      const userData = { id, name, email, phone: phone || '', dob: dob || '' };

      setUser(userData);
      setRole(userRole);

      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('role', userRole);
      localStorage.setItem('token', token);

      return { success: true, role: userRole };
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Login failed';
      setError(msg);
      return { success: false };
    }
  };
 
  const registerUser = async (formData) => {
    try {
      const response = await api.post('/auth/register', {
        ...formData,
        role: 'CUSTOMER'
      });
      // Return the OTP from the backend so the UI can display it in a popup
      return { success: true, otp: response.data.otp };
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      return { success: false };
    }
  };
 
  const verifyOtp = async (email, otp) => {
    try {
      const response = await api.post('/auth/verify-otp', { email, otp });
      const { token, role, name, id, phone, dob } = response.data;

      const userRole = role.toLowerCase();

      // For customers, create profile record in Customer Service with the SAME Auth ID
      if (userRole === 'customer') {
        try {
          await api.post('/api/customers', {
            id,                    // Auth user's ID — used as Customer PK
            phone: phone || '',
            dob: dob || null,
          }, { headers: { Authorization: `Bearer ${token}` } });
        } catch (custErr) {
          // Already exists — that's fine
          console.log('Customer profile already exists or creation skipped:', custErr.response?.status);
        }
      }

      // Auth ID = Customer ID (same value everywhere)
      const userData = { id, name, email, phone: phone || '', dob: dob || '' };

      setUser(userData);
      setRole(userRole);

      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('role', userRole);
      localStorage.setItem('token', token);

      return true;
    } catch (err) {
      setError('Invalid or expired OTP');
      return false;
    }
  };
 
  const forgotPassword = async (email) => {
    try {
      await api.post('/auth/forgot-password', { email });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to send OTP. Please try again.';
      setError(message);
      return { success: false, message };
    }
  };
 
  const resetPassword = async (email, otp, newPassword) => {
    try {
      await api.post('/auth/reset-password', { email, otp, newPassword });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to reset password. Please try again.';
      setError(message);
      return { success: false, message };
    }
  };
 
  const logout = () => {
    setUser(null);
    setRole(null);
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    localStorage.removeItem('token');
  };
 
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };
 
  return (
    <AuthContext.Provider value={{
      user, role, loading, error,
      login, registerUser, verifyOtp, forgotPassword, resetPassword, logout, updateUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}
 