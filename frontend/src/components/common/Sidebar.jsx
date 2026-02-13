import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { applicationAPI } from '../../utils/api';

export default function Sidebar({ onMobileToggle, mobileOpen, isCollapsed, onCollapsedChange }) {
  const [stats, setStats] = useState({
    pending: 0,
    highRisk: 0
  });
  const { role } = useAuth();
  const location = useLocation();

  // Load stats for notifications
  useEffect(() => {
    const loadStats = async () => {
      if (role === 'underwriter') {
        try {
          const response = await applicationAPI.getAll();
          const data = response.data || [];
          setStats({
            pending: data.filter(a => a.status === 'pending').length,
            highRisk: data.filter(a => a.riskScore > 70).length
          });
        } catch (err) {
          console.error('Failed to load stats:', err);
        }
      }
    };
    loadStats();
  }, [role]);

  const handleCollapseToggle = () => {
    onCollapsedChange(!isCollapsed);
  };

  const getMenuItems = () => {
    if (role === 'customer') {
      return [
        { label: 'Dashboard', path: '/customer/dashboard' },
        { label: 'Applications', path: '/customer/applications' },
        { label: 'Policies', path: '/customer/policies' },
        { label: 'Profile', path: '/customer/profile' },
        { label: 'Settings', path: '/customer/settings' }
      ];
    } else if (role === 'underwriter') {
      return [
        { label: 'Dashboard', path: '/underwriter/dashboard' },
        { label: 'Pending Review', path: '/underwriter/pending' },
        { label: 'Notifications', path: '/underwriter/notifications', badge: stats.pending + stats.highRisk },
        { label: 'Settings', path: '/underwriter/settings' }
      ];
    } else if (role === 'admin') {
      return [
        { label: 'Dashboard', path: '/admin/dashboard' },
        { label: 'Products', path: '/admin/products' },
        { label: 'Users', path: '/admin/users' },
        { label: 'Risk Reports', path: '/admin/risk-reports' },
        { label: 'Reports', path: '/admin/reports' },
        { label: 'Settings', path: '/admin/settings' }
      ];
    }
    return [];
  };

  const items = getMenuItems();

  return (
    <>
      {/* Mobile overlay backdrop */}
      {mobileOpen && (
        <div
          className="fixed md:hidden inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => onMobileToggle && onMobileToggle(false)}
        />
      )}
      <aside className={`sidebar transition-all fixed md:static top-0 left-0 h-screen md:h-auto ${
        mobileOpen ? 'translate-x-0 z-40' : '-translate-x-full md:translate-x-0'
      } ${mobileOpen ? 'block' : 'hidden md:block'} ${isCollapsed && !mobileOpen ? 'w-16 lg:w-20' : 'w-48 lg:w-56'}`}>
        <button
          onClick={() => {
            handleCollapseToggle();
            if (mobileOpen) {
              onMobileToggle && onMobileToggle(false);
            }
          }}
          className="hidden md:flex w-full p-2 sm:p-3 md:p-4 text-white hover:bg-blue-600 text-2xl sm:text-3xl md:text-4xl font-bold items-center justify-end pr-4 md:pr-6"
        >
          {isCollapsed ? '→' : '←'}
        </button>
        <nav className="mt-2 md:mt-4">
          {items.map(item => (
            <div key={item.path} className="relative">
              <Link
                to={item.path}
                className={`sidebar-link text-xs sm:text-sm ${isCollapsed && !mobileOpen ? 'justify-center' : ''} ${
                  location.pathname === item.path ? 'active' : ''
                }`}
                title={isCollapsed && !mobileOpen ? item.label : ''}
                onClick={() => mobileOpen && onMobileToggle && onMobileToggle(false)}
              >
                <span className="whitespace-nowrap">{isCollapsed && !mobileOpen ? item.label[0] : item.label}</span>
                {item.badge && item.badge > 0 && !(isCollapsed && !mobileOpen) && (
                  <span className="ml-auto bg-red-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
