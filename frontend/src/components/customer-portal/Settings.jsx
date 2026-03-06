import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { authAPI } from '../../utils/api';
 
export default function CustomerSettings() {
  const { user, logout } = useAuth();
 
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
 
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    setPasswordErrors(prev => ({
      ...prev,
      [name]: ''
    }));
  };
 
  const validatePasswordForm = () => {
    const errors = {};
 
    if (!passwordData.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }
 
    if (!passwordData.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters';
    }
 
    if (!passwordData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password';
    }
 
    // Check if new password and confirm password match
    if (
      passwordData.newPassword &&
      passwordData.confirmPassword &&
      passwordData.newPassword !== passwordData.confirmPassword
    ) {
      errors.confirmPassword = 'New password and confirm password must match';
    }
 
    // Check if new password is different from current password
    if (
      passwordData.currentPassword &&
      passwordData.newPassword &&
      passwordData.currentPassword === passwordData.newPassword
    ) {
      errors.newPassword = 'New password must be different from current password';
    }
 
    return errors;
  };
 
  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
 
    const errors = validatePasswordForm();
    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }
 
    setPasswordLoading(true);
    setPasswordErrors({});
    try {
      // Use Auth service change-password endpoint
      // It verifies current password and sets the new one in a single call
      await authAPI.changePassword(
        user.email,
        passwordData.currentPassword,
        passwordData.newPassword
      );
 
      // Clear errors before showing success
      setPasswordErrors({});
 
      setPasswordSuccess(true);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
 
      // Auto-logout after 2 seconds so user must re-login with new password
      setTimeout(() => {
        setPasswordSuccess(false);
        logout();
      }, 2000);
    } catch (err) {
      console.error('Password update error:', err);
      if (err.response?.status === 401) {
        setPasswordErrors({ currentPassword: 'Current password is incorrect' });
      } else {
        setPasswordErrors({ form: 'Error updating password. Please try again.' });
      }
    } finally {
      setPasswordLoading(false);
    }
  };
 
  return (
    <div className="space-y-6 px-3 sm:px-4 lg:px-6 pb-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Password &amp; Security</h1>
        <p className="text-slate-600 text-sm mt-2">Manage your password and sign-out</p>
      </div>
 
      {passwordSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg animate-slideInRight">
          <p className="font-semibold text-emerald-700">Password updated successfully!</p>
          <p className="text-sm text-emerald-600 mt-1">
            You will be logged out shortly. Please log in again with your new password.
          </p>
        </div>
      )}
 
      {/* Change Password */}
      <div className="space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-5 sm:px-6 py-4 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
            <p className="text-sm text-slate-600 mt-1">Update your password to keep your account secure</p>
          </div>
 
          <form onSubmit={handlePasswordUpdate} className="p-5 sm:p-6 space-y-5">
            {passwordErrors.form && (
              <div className="p-3 rounded-md bg-red-50 border border-red-200">
                <p className="text-sm text-red-700 font-medium">{passwordErrors.form}</p>
              </div>
            )}
 
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Current Password</label>
              <input
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter your current password"
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  passwordErrors.currentPassword ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              />
              {passwordErrors.currentPassword && (
                <p className="text-red-600 text-xs mt-2 font-medium">{passwordErrors.currentPassword}</p>
              )}
            </div>
 
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">New Password</label>
              <input
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                placeholder="Enter new password (minimum 6 characters)"
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  passwordErrors.newPassword ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              />
              {passwordErrors.newPassword && (
                <p className="text-red-600 text-xs mt-2 font-medium">{passwordErrors.newPassword}</p>
              )}
            </div>
 
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Confirm your new password"
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  passwordErrors.confirmPassword ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              />
              {passwordErrors.confirmPassword && (
                <p className="text-red-600 text-xs mt-2 font-medium">{passwordErrors.confirmPassword}</p>
              )}
            </div>
 
            <button
              type="submit"
              disabled={passwordLoading}
              className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-indigo-600/30 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {passwordLoading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
 
        {/* Sign Out */}
        <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl border border-red-200 overflow-hidden shadow-sm">
          <div className="px-5 sm:px-6 py-4 border-b border-red-200">
            <h2 className="text-lg font-bold text-red-700">Sign Out</h2>
            <p className="text-sm text-red-600 mt-1">Sign out from all your devices</p>
          </div>
          <div className="p-5 sm:p-6">
            <button
              onClick={logout}
              className="w-full px-4 py-2.5 rounded-lg border-2 border-red-300 text-red-700 font-semibold text-sm hover:bg-red-50 transition-all duration-200 active:scale-95"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}