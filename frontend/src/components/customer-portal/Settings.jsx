import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { customerAPI } from '../../utils/api';

export default function CustomerSettings() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('notifications');
  const [formData, setFormData] = useState({
    notificationsEmail: true,
    notificationsSMS: false,
    marketingEmails: false
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : e.target.value
    }));
  };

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
    if (passwordData.newPassword && passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = 'New password and confirm password must match';
    }

    // Check if new password is different from current password
    if (passwordData.currentPassword && passwordData.newPassword && passwordData.currentPassword === passwordData.newPassword) {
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
      // Verify current password by attempting to login
      const loginResponse = await customerAPI.login(user.email, passwordData.currentPassword);
      
      if (!loginResponse.data || loginResponse.data.length === 0) {
        setPasswordErrors({ currentPassword: 'Current password is incorrect' });
        setPasswordLoading(false);
        return;
      }

      // Verify new password and confirm password match (double check)
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        setPasswordErrors({ confirmPassword: 'New password and confirm password must match' });
        setPasswordLoading(false);
        return;
      }

      // Verify new password is different from current password
      if (passwordData.currentPassword === passwordData.newPassword) {
        setPasswordErrors({ newPassword: 'New password must be different from current password' });
        setPasswordLoading(false);
        return;
      }

      // Update password in the customer record while preserving all other fields
      const updatedUser = { ...user, password: passwordData.newPassword };
      await customerAPI.update(user.id, updatedUser);
      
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
      if (err.response?.status === 404) {
        setPasswordErrors({ currentPassword: 'Current password is incorrect' });
      } else {
        setPasswordErrors({ form: 'Error updating password. Please try again.' });
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 px-3 sm:px-4 lg:px-6 pb-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-600 text-sm mt-2">Manage your preferences and security</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-slate-200 flex gap-1">
        <button
          onClick={() => setActiveTab('notifications')}
          className={`px-5 py-3 font-semibold text-sm border-b-2 transition-all duration-200 ${
            activeTab === 'notifications'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Notifications
        </button>
        <button
          onClick={() => setActiveTab('password')}
          className={`px-5 py-3 font-semibold text-sm border-b-2 transition-all duration-200 ${
            activeTab === 'password'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Password & Security
        </button>
      </div>

      {saved && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg animate-slideInRight">
          <p className="text-emerald-700 font-semibold">Settings saved successfully!</p>
        </div>
      )}

      {passwordSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg animate-slideInRight">
          <p className="font-semibold text-emerald-700">Password updated successfully!</p>
          <p className="text-sm text-emerald-600 mt-1">Please logout and login again with your new password.</p>
        </div>
      )}

      {/* Notification Settings */}
      {activeTab === 'notifications' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-5 sm:px-6 py-4 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">Notification Preferences</h2>
            <p className="text-sm text-slate-600 mt-1">Control how you receive updates</p>
          </div>
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors duration-200">
              <div className="flex-1">
                <p className="font-semibold text-slate-900">Email Notifications</p>
                <p className="text-sm text-slate-600 mt-1">Receive updates about applications and policies</p>
              </div>
              <label className="relative inline-flex cursor-pointer ml-4">
                <input
                  type="checkbox"
                  name="notificationsEmail"
                  checked={formData.notificationsEmail}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors duration-200">
              <div className="flex-1">
                <p className="font-semibold text-slate-900">SMS Notifications</p>
                <p className="text-sm text-slate-600 mt-1">Get important alerts via text message</p>
              </div>
              <label className="relative inline-flex cursor-pointer ml-4">
                <input
                  type="checkbox"
                  name="notificationsSMS"
                  checked={formData.notificationsSMS}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors duration-200">
              <div className="flex-1">
                <p className="font-semibold text-slate-900">Marketing Emails</p>
                <p className="text-sm text-slate-600 mt-1">Receive offers and updates about new products</p>
              </div>
              <label className="relative inline-flex cursor-pointer ml-4">
                <input
                  type="checkbox"
                  name="marketingEmails"
                  checked={formData.marketingEmails}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            <button
              onClick={handleSave}
              className="w-full mt-6 px-4 py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-indigo-600/30 active:scale-95"
            >
              Save Preferences
            </button>
          </div>
        </div>
      )}

      {/* Password Change */}
      {activeTab === 'password' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-5 sm:px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
              <p className="text-sm text-slate-600 mt-1">Update your password to keep your account secure</p>
            </div>
            <form onSubmit={handlePasswordUpdate} className="p-5 sm:p-6 space-y-5">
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
      )}
    </div>
  );
}
