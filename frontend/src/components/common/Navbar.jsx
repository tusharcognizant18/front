import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import RiskGuardIcon from './RiskGuardIcon';
import { SidebarContext } from '../../main';

export default function Navbar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const sidebarContext = useContext(SidebarContext);
  const { sidebarMobileOpen, setSidebarMobileOpen } = sidebarContext || { sidebarMobileOpen: false, setSidebarMobileOpen: () => {} };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleLogoClick = () => {
    if (user) {
      logout();
    }
    navigate('/');
  };

  const toggleSidebar = () => {
    setSidebarMobileOpen(!sidebarMobileOpen);
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="flex items-center justify-between px-3 sm:px-4 md:px-6 py-3 sm:py-4">
        {/* Left Section - Logo & Menu Toggle */}
        <div className="flex items-center gap-3">
          {sidebarContext && (
            <button
              onClick={toggleSidebar}
              className="md:hidden flex items-center justify-center w-10 h-10 text-slate-700 hover:bg-slate-100 rounded-lg transition-all duration-200 hover:scale-105"
              title="Toggle menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}
          <button 
            onClick={handleLogoClick} 
            className="flex items-center gap-2 hover:opacity-90 transition-opacity duration-200"
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-700">
              <RiskGuardIcon />
            </div>
            <span className="hidden sm:inline text-base md:text-lg font-semibold text-slate-900 tracking-tight">RiskGuard</span>
          </button>
        </div>

        {/* Right Section - User Info & Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          {user ? (
            <>
              <div className="hidden sm:flex items-center gap-2">
                <div className="text-right">
                  <div className="text-xs md:text-sm font-medium text-slate-900 truncate max-w-xs">{user.email}</div>
                  <div className="text-xs text-slate-500 capitalize">{role}</div>
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center">
                  <span className="text-xs font-bold text-white">{user.email?.charAt(0).toUpperCase()}</span>
                </div>
              </div>
              <button 
                onClick={handleLogout} 
                className="px-3 sm:px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs sm:text-sm transition-all duration-200 hover:shadow-sm active:scale-95"
              >
                Logout
              </button>
            </>
          ) : (
            <Link 
              to="/login" 
              className="px-3 sm:px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white hover:text-white font-medium text-xs sm:text-sm transition-all duration-200 hover:shadow-md hover:shadow-indigo-600/40 active:scale-95"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
