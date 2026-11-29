import React from 'react';
import Button from './Button';

export default function EmptyState({
  icon: Icon,
  title = 'No data found',
  description = 'There are no records matching your selected filters.',
  actionLabel,
  onAction,
  className = ''
}) {
  return (
    <div
      className={`saas-card p-10 text-center flex flex-col items-center justify-center ${className}`}
    >
      {Icon && (
        <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 flex items-center justify-center mb-4">
          <Icon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
        </div>
      )}
      <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-1.5 mb-5">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
