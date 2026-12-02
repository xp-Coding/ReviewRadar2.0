import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  if (!message) return null;

  const styles = {
    success: 'bg-slate-900 text-white border-slate-800 dark:bg-white dark:text-slate-900 dark:border-slate-200',
    error: 'bg-rose-600 text-white border-rose-500',
    warning: 'bg-amber-500 text-white border-amber-400',
    info: 'bg-indigo-600 text-white border-indigo-500'
  };

  const iconColors = {
    success: 'text-emerald-400 dark:text-emerald-600',
    error: 'text-white',
    warning: 'text-white',
    info: 'text-indigo-200'
  };

  const icons = {
    success: CheckCircle2,
    error: AlertTriangle,
    warning: AlertTriangle,
    info: Info
  };

  const Icon = icons[type] || CheckCircle2;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-md" role="status" aria-live="polite">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-saas-lg ${
          styles[type] || styles.success
        }`}
      >
        <Icon className={`w-4 h-4 flex-shrink-0 ${iconColors[type] || iconColors.success}`} />
        <span className="font-medium text-sm">{message}</span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss notification"
            className="ml-1 p-1 rounded-md opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
