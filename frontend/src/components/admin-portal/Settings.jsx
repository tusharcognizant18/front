import React, { useState } from 'react';

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('system');
  const [saved, setSaved] = useState(false);
  
  const [systemSettings, setSystemSettings] = useState({
    appName: 'RiskGuard',
    maintenanceMode: false,
    autoBackup: true
  });

  const [securitySettings, setSecuritySettings] = useState({
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    twoFactorAuth: false
  });

  const handleSystemChange = (e) => {
    const { name, type, checked, value } = e.target;
    setSystemSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSecurityChange = (e) => {
    const { name, type, checked, value } = e.target;
    setSecuritySettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : parseInt(value)
    }));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    console.log('Settings saved:', { systemSettings, securitySettings });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">System Settings</h1>

      {/* Tab Navigation */}
      <div className="flex gap-4 border-b">
        <button
          onClick={() => setActiveTab('system')}
          className={`pb-3 px-4 font-medium transition ${activeTab === 'system' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600 hover:text-gray-800'}`}
        >
          System
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`pb-3 px-4 font-medium transition ${activeTab === 'security' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600 hover:text-gray-800'}`}
        >
          Security
        </button>
      </div>

      {saved && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800 font-medium">✓ Settings saved successfully!</p>
        </div>
      )}

      {/* System Settings Tab */}
      {activeTab === 'system' && (
        <div className="card">
          <div className="card-header">
            <h2 className="text-xl font-bold">System Configuration</h2>
          </div>
          <div className="card-body space-y-6">
            
            <div className="form-group">
              <label className="block text-sm font-semibold mb-2">Application Name</label>
              <input
                type="text"
                name="appName"
                value={systemSettings.appName}
                onChange={handleSystemChange}
                className="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-1/2"
                placeholder="Enter application name"
              />
              <p className="text-xs text-gray-500 mt-1">Displayed in the header and branding</p>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div>
                <p className="font-semibold text-gray-700">Enable Auto-Backup</p>
                <p className="text-sm text-gray-600">Automatically backup database daily</p>
              </div>
              <input
                type="checkbox"
                name="autoBackup"
                checked={systemSettings.autoBackup}
                onChange={handleSystemChange}
                className="w-5 h-5 cursor-pointer rounded"
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div>
                <p className="font-semibold text-yellow-800">Maintenance Mode</p>
                <p className="text-sm text-yellow-700">Disable user access for maintenance</p>
              </div>
              <input
                type="checkbox"
                name="maintenanceMode"
                checked={systemSettings.maintenanceMode}
                onChange={handleSystemChange}
                className="w-5 h-5 cursor-pointer rounded"
              />
            </div>

            <button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg transition">
              Save System Settings
            </button>
          </div>
        </div>
      )}

      {/* Security Settings Tab */}
      {activeTab === 'security' && (
        <div className="card">
          <div className="card-header">
            <h2 className="text-xl font-bold">Security Configuration</h2>
          </div>
          <div className="card-body space-y-6">
            
            <div className="form-group">
              <label className="block text-sm font-semibold mb-2">Session Timeout (minutes)</label>
              <input
                type="number"
                name="sessionTimeout"
                value={securitySettings.sessionTimeout}
                onChange={handleSecurityChange}
                min="5"
                max="240"
                className="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-1/3"
              />
              <p className="text-xs text-gray-500 mt-1">Auto-logout user after inactivity</p>
            </div>

            <div className="form-group">
              <label className="block text-sm font-semibold mb-2">Max Login Attempts</label>
              <input
                type="number"
                name="maxLoginAttempts"
                value={securitySettings.maxLoginAttempts}
                onChange={handleSecurityChange}
                min="3"
                max="10"
                className="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-1/3"
              />
              <p className="text-xs text-gray-500 mt-1">Lock account after failed attempts</p>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div>
                <p className="font-semibold text-gray-700">Two-Factor Authentication</p>
                <p className="text-sm text-gray-600">Require 2FA for admin accounts</p>
              </div>
              <input
                type="checkbox"
                name="twoFactorAuth"
                checked={securitySettings.twoFactorAuth}
                onChange={handleSecurityChange}
                className="w-5 h-5 cursor-pointer rounded"
              />
            </div>

            <button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg transition">
              Save Security Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
