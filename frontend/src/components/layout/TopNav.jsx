import React, { useState, useRef, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  Bell,
  Search,
  Moon,
  Sun,
  User,
  RotateCcw,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Plus,
  Command,
  LogOut
} from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { useWorkspace } from '../../hooks/useWorkspace';
import { evaluateAlertRules } from '../../utils/analytics';

export default function TopNav({
  setMobileOpen,
  onResetDemoData,
  onOpenCommandPalette
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user, settings, alerts, reviews, apps, logoutUser } = useWorkspace();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const evaluatedAlerts = evaluateAlertRules(alerts, reviews, apps);
  const activeAlerts = evaluatedAlerts.filter((a) => a.triggered);
  const unreadCount = activeAlerts.filter((a) => !a.acknowledged).length;

  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pathTitles = {
    '/dashboard': 'Dashboard Overview',
    '/alerts': 'Alerts & Watchlist Rules',
    '/apps': 'App Portfolio',
    '/collection': 'Review Collection & Import',
    '/reviews': 'Review Explorer',
    '/analysis': 'Complaint Analysis & Roadmap',
    '/reports': 'Executive Reports',
    '/settings': 'Workspace Settings'
  };

  const currentTitle = pathTitles[location.pathname] || 'Analytics Console';

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between px-4 sm:px-6 no-print">
      {/* Left: Mobile Menu & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open mobile navigation menu"
          className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
            <span>Workspace</span>
            <span>/</span>
            <span className="text-slate-600 dark:text-slate-300 truncate">{currentTitle}</span>
          </div>
          <h1 className="text-sm sm:text-base font-semibold tracking-tight text-slate-900 dark:text-white truncate">
            {currentTitle}
          </h1>
        </div>
      </div>

      {/* Right: Command Search, Quick Collect, Theme, Alerts, Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Global Command Palette Button */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="hidden md:flex items-center justify-between gap-4 w-56 lg:w-64 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5" />
            <span>Search or jump to...</span>
          </span>
          <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-slate-500">
            <Command className="w-2.5 h-2.5" />K
          </kbd>
        </button>

        {/* Quick Action CTA */}
        <button
          type="button"
          onClick={() => navigate('/collection')}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-saas-xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Ingest Reviews</span>
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>

        {/* Alerts & Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen(!notifOpen)}
            aria-label="Notifications and alerts"
            className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-saas-lg z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Triggered Watchlist Alerts
                </span>
                <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                  {activeAlerts.length} active
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
                {activeAlerts.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    All monitored metrics are within healthy thresholds.
                  </div>
                ) : (
                  activeAlerts.map((al) => (
                    <button
                      key={al.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/alerts');
                      }}
                      className="w-full text-left p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                    >
                      <div className="flex items-start gap-2.5">
                        {al.severity === 'critical' || al.severity === 'high' ? (
                          <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {al.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {al.appName} · {al.summary}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
              <Link
                to="/alerts"
                onClick={() => setNotifOpen(false)}
                className="block py-2.5 px-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 text-center text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Manage Alert Rules &rarr;
              </Link>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1 pr-2 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-semibold text-xs flex items-center justify-center">
              {user?.initials || settings.initials || 'US'}
            </div>
            <span className="hidden sm:inline font-medium text-xs text-slate-700 dark:text-slate-200">
              {user?.name || settings.displayName || 'Workspace User'}
            </span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-saas-lg z-50 overflow-hidden">
              <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
                <p className="font-semibold text-xs text-slate-900 dark:text-white">{user?.name || settings.displayName}</p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">{user?.email || settings.email}</p>
              </div>
              <div className="p-1.5 space-y-0.5">
                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Workspace Settings</span>
                </Link>
                <Link
                  to="/"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  <span>Product Landing Page</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    if (onResetDemoData) onResetDemoData();
                  }}
                  className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Workspace Data</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setProfileOpen(false);
                    await logoutUser();
                    navigate('/');
                  }}
                  className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-slate-400" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
