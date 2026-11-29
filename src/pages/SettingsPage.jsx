import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  User,
  Moon,
  Sun,
  Monitor,
  Sliders,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Save
} from 'lucide-react';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Dialog from '../components/common/Dialog';
import { useTheme } from '../hooks/useTheme';
import { getStoredApps, getStoredSettings, saveSettings, resetAllDemoData } from '../utils/storage';

export default function SettingsPage() {
  const { showToast } = useOutletContext() || { showToast: () => {} };
  const { themePreference, systemTheme, setTheme } = useTheme();
  const apps = getStoredApps();
  const initialSettings = getStoredSettings();

  const [displayName, setDisplayName] = useState(initialSettings.displayName || 'Alex Chen');
  const [email, setEmail] = useState(initialSettings.email || 'alex.chen@productpulse.io');
  const [initials, setInitials] = useState(initialSettings.initials || 'AC');
  const [defaultDateRange, setDefaultDateRange] = useState(initialSettings.defaultDateRange || '90d');
  const [defaultAppId, setDefaultAppId] = useState(initialSettings.defaultAppId || 'all');
  const [pageSize, setPageSize] = useState(initialSettings.pageSize || 10);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    saveSettings({
      displayName,
      email,
      initials: initials.toUpperCase().slice(0, 3),
      defaultDateRange,
      defaultAppId,
      pageSize: Number(pageSize)
    });
    showToast('Workspace preferences saved locally');
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    saveSettings({ theme: newTheme });
    showToast(`Appearance set to ${newTheme === 'system' ? `System (${systemTheme})` : newTheme}`);
  };

  const handleExecuteReset = () => {
    resetAllDemoData();
    setResetModalOpen(false);
    showToast('Workspace restored to factory defaults. Reloading...');
    setTimeout(() => {
      window.location.reload();
    }, 800);
  };

  const themeOptions = [
    {
      id: 'system',
      title: 'System Default',
      desc: `Currently ${systemTheme}`,
      icon: Monitor
    },
    {
      id: 'light',
      title: 'Light',
      desc: 'Crisp slate canvas',
      icon: Sun
    },
    {
      id: 'dark',
      title: 'Dark',
      desc: 'Deep obsidian slate',
      icon: Moon
    }
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="saas-card p-5 sm:p-6">
        <Badge variant="brand" size="xs" className="mb-1.5">Preferences</Badge>
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Workspace Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Customize your profile identity, appearance mode, and default dashboard scopes stored in browser localStorage.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Profile */}
        <div className="saas-card p-6">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400 flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-slate-900 dark:text-white">Profile Identity</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Displayed in workspace header &amp; exports</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="saas-input"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="saas-input"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Avatar Initials
              </label>
              <input
                type="text"
                maxLength={3}
                value={initials}
                onChange={(e) => setInitials(e.target.value.toUpperCase())}
                className="saas-input uppercase font-mono text-center"
                required
              />
            </div>
          </div>
        </div>

        {/* Appearance (Tri-State: System / Light / Dark) */}
        <div className="saas-card p-6">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400 flex items-center justify-center">
              <Sun className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-slate-900 dark:text-white">Appearance</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Follow OS theme preference or pin an explicit color scheme
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {themeOptions.map((opt) => {
              const Icon = opt.icon;
              const selected = themePreference === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleThemeChange(opt.id)}
                  className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                    selected
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-500/15 dark:border-indigo-400 ring-1 ring-indigo-600/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-slate-700 dark:text-slate-200" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{opt.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{opt.desc}</p>
                    </div>
                  </div>
                  {selected && <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Analytical Defaults */}
        <div className="saas-card p-6">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-slate-900 dark:text-white">Analytical Defaults</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Default window, app scope, and pagination</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Default Time Window
              </label>
              <select value={defaultDateRange} onChange={(e) => setDefaultDateRange(e.target.value)} className="saas-input">
                <option value="10d">Last 10 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="all">All time</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Default Application
              </label>
              <select value={defaultAppId} onChange={(e) => setDefaultAppId(e.target.value)} className="saas-input">
                <option value="all">All Applications</option>
                {apps.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Explorer Page Size
              </label>
              <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} className="saas-input">
                <option value={5}>5 rows per page</option>
                <option value={10}>10 rows per page</option>
                <option value={20}>20 rows per page</option>
                <option value={50}>50 rows per page</option>
              </select>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <Button variant="primary" type="submit" icon={Save}>
              Save Preferences
            </Button>
          </div>
        </div>

        {/* Reset Zone */}
        <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/60 dark:bg-rose-500/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-base text-rose-700 dark:text-rose-300">
              Reset Workspace Data
            </h3>
            <p className="text-xs text-rose-700/80 dark:text-rose-300/80 mt-1 max-w-lg">
              Restore the initial 3 sample apps, 110+ seeded reviews, alert rules, and roadmap votes.
            </p>
          </div>
          <Button variant="danger" size="sm" icon={RotateCcw} onClick={() => setResetModalOpen(true)}>
            Reset Demo Data
          </Button>
        </div>
      </form>

      <Dialog
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Confirm Workspace Reset"
        subtitle="Restore factory sample dataset"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-500/10 dark:border-amber-500/30 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-slate-700 dark:text-slate-300">
              This will reset all custom apps, imported reviews, triage notes, alert rules, and preferences in localStorage back to initial sample values.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setResetModalOpen(false)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={handleExecuteReset}>Yes, Reset</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
