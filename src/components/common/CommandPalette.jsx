import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  Smartphone,
  DownloadCloud,
  FileSearch,
  AlertOctagon,
  FileText,
  Settings,
  BellRing,
  Sun,
  Moon,
  ArrowRight,
  MessageSquare,
  CornerDownLeft
} from 'lucide-react';
import { getStoredApps, getStoredReviews } from '../../utils/storage';
import { useTheme } from '../../hooks/useTheme';

export default function CommandPalette({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef(null);
  const inputRef = useRef(null);

  const apps = useMemo(() => (isOpen ? getStoredApps() : []), [isOpen]);
  const reviews = useMemo(() => (isOpen ? getStoredReviews() : []), [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      if (!dialog.open) dialog.showModal();
      setTimeout(() => inputRef.current?.focus(), 20);
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      if (isOpen) onClose();
    };
    const handleCancel = (e) => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
    };
  }, [isOpen, onClose]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();

    const pages = [
      { id: 'nav-dash', group: 'Navigation', label: 'Dashboard Overview', hint: 'KPIs & charts', icon: LayoutDashboard, action: () => navigate('/dashboard') },
      { id: 'nav-alerts', group: 'Navigation', label: 'Alerts & Watchlist Rules', hint: 'Thresholds & triggers', icon: BellRing, action: () => navigate('/alerts') },
      { id: 'nav-apps', group: 'Navigation', label: 'App Portfolio', hint: 'Manage & compare apps', icon: Smartphone, action: () => navigate('/apps') },
      { id: 'nav-collect', group: 'Navigation', label: 'Review Collection & Import', hint: 'Simulate or import CSV', icon: DownloadCloud, action: () => navigate('/collection') },
      { id: 'nav-reviews', group: 'Navigation', label: 'Review Explorer', hint: 'Triage, filter & reply', icon: FileSearch, action: () => navigate('/reviews') },
      { id: 'nav-analysis', group: 'Navigation', label: 'Complaint Analysis & Roadmap', hint: 'Clusters & feature votes', icon: AlertOctagon, action: () => navigate('/analysis') },
      { id: 'nav-reports', group: 'Navigation', label: 'Executive Reports', hint: 'CSV, JSON, Print & Briefs', icon: FileText, action: () => navigate('/reports') },
      { id: 'nav-settings', group: 'Navigation', label: 'Workspace Settings', hint: 'Theme, profile & reset', icon: Settings, action: () => navigate('/settings') }
    ];

    const actions = [
      {
        id: 'act-theme',
        group: 'Quick Actions',
        label: `Switch to ${isDark ? 'Light' : 'Dark'} Mode`,
        hint: 'Toggle workspace appearance',
        icon: isDark ? Sun : Moon,
        action: () => toggleTheme()
      },
      {
        id: 'act-neg',
        group: 'Quick Actions',
        label: 'Filter Negative Reviews',
        hint: 'Open Explorer with negative filter',
        icon: MessageSquare,
        action: () => navigate('/reviews?sentiment=negative')
      }
    ];

    const appItems = apps.map((a) => ({
      id: `app-${a.id}`,
      group: 'Tracked Apps',
      label: a.name,
      hint: `${a.store} • ${a.currentVersion}`,
      icon: Smartphone,
      action: () => navigate(`/apps?appId=${a.id}`)
    }));

    const matchedReviews = q.length >= 2
      ? reviews
          .filter(
            (r) =>
              (r.title && r.title.toLowerCase().includes(q)) ||
              (r.content && r.content.toLowerCase().includes(q)) ||
              (r.author && r.author.toLowerCase().includes(q))
          )
          .slice(0, 5)
          .map((r) => ({
            id: `rev-${r.id}`,
            group: 'Matching Reviews',
            label: r.title,
            hint: `${r.appName.split('-')[0].trim()} • ${r.rating}★`,
            icon: MessageSquare,
            action: () => navigate(`/reviews?search=${encodeURIComponent(r.title)}`)
          }))
      : [];

    const all = [...pages, ...actions, ...appItems, ...matchedReviews];
    if (!q) return [...pages.slice(0, 6), ...actions, ...appItems];
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query, apps, reviews, isDark, navigate, toggleTheme]);

  const handleSelect = (item) => {
    if (!item) return;
    item.action();
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      handleSelect(items[activeIndex]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label="Command palette"
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="w-[min(92vw,38rem)] rounded-2xl bg-transparent p-0 text-slate-900 dark:text-slate-100"
    >
      {isOpen && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-saas-lg overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Jump to page, app, review, or action..."
              className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
            />
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded">
              ESC
            </kbd>
          </div>

          <div className="max-h-80 overflow-y-auto p-2">
            {items.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No matching commands or reviews for "{query}".
              </div>
            ) : (
              <div className="space-y-0.5">
                {items.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-indigo-50 text-indigo-900 dark:bg-indigo-500/15 dark:text-indigo-200'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            active
                              ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{item.label}</div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                            {item.group} · {item.hint}
                          </div>
                        </div>
                      </div>
                      {active ? (
                        <CornerDownLeft className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex items-center justify-between text-[11px] text-slate-400">
            <span>Use ↑↓ to navigate, Enter to select</span>
            <span className="font-mono">ReviewRadar Quick Command</span>
          </div>
        </div>
      )}
    </dialog>
  );
}
