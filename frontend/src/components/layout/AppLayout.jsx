import React, { useState, useEffect, useCallback } from 'react';
import { Outlet, Link } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import Dialog from '../common/Dialog';
import Button from '../common/Button';
import Toast from '../common/Toast';
import CommandPalette from '../common/CommandPalette';
import { AuthCard } from '../auth/AuthModal';
import { useWorkspace } from '../../hooks/useWorkspace';
import { AlertTriangle, Radar } from 'lucide-react';

export default function AppLayout() {
  const { user, authChecked, resetWorkspace, apiConnected, loading, refreshWorkspace } = useWorkspace();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  // Global Cmd/Ctrl + K Command Palette shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (user) setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user]);

  const handleConfirmReset = async () => {
    try {
      await resetWorkspace();
      setResetDialogOpen(false);
      showToast('All MongoDB workspace collections cleared!');
    } catch (err) {
      showToast(err.message || 'Failed to clear workspace', 'error');
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
          <Radar className="w-5 h-5 text-indigo-600 animate-spin" />
          <span>Checking workspace session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md saas-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-saas-sm">
                <Radar className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-display font-bold text-lg text-slate-900 dark:text-white leading-tight">
                  ReviewRadar
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">Workspace Access</p>
              </div>
            </div>
            <Link to="/" className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
              &larr; Home
            </Link>
          </div>

          <AuthCard />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div
        className={`flex-1 flex flex-col transition-all duration-200 ${
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
        }`}
      >
        <TopNav
          setMobileOpen={setMobileOpen}
          onResetDemoData={() => setResetDialogOpen(true)}
          onOpenCommandPalette={() => setCmdOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {!loading && !apiConnected && (
            <div className="mb-5 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                <span>
                  Backend API not reachable. Start <code className="font-mono">npm run dev:backend</code> to connect to MongoDB.
                </span>
              </div>
              <Button variant="secondary" size="xs" onClick={refreshWorkspace}>
                Retry Connection
              </Button>
            </div>
          )}
          <Outlet context={{ showToast }} />
        </main>

        <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-500 dark:text-slate-400 no-print">
          <span>ReviewRadar · Customer Feedback &amp; Product Intelligence</span>
          <span className="font-mono text-[11px]">
            MERN Stack · MongoDB Atlas Persistence
          </span>
        </footer>
      </div>

      <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />

      <Dialog
        isOpen={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        title="Clear Workspace Data"
        subtitle="Remove all records from MongoDB"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-500/10 dark:border-amber-500/30">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              This will delete all registered apps, reviews, collection runs, alert rules, and roadmap items stored in MongoDB and reset preferences to defaults.
            </p>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setResetDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmReset}>
              Clear Everything
            </Button>
          </div>
        </div>
      </Dialog>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
