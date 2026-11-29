import React from 'react';

export default function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendPositive = true,
  accentColor = 'indigo',
  className = ''
}) {
  const accentClasses = {
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
    yellow: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    coral: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
    mint: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    blue: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400'
  };

  return (
    <div
      className={`saas-card p-5 flex flex-col justify-between transition-all duration-150 hover:shadow-saas hover:border-slate-300 dark:hover:border-slate-700 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block truncate">
            {title}
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums truncate">
              {value}
            </span>
          </div>
        </div>

        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
              accentClasses[accentColor] || accentClasses.indigo
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400 truncate">
          {subtitle}
        </span>
        {trend && (
          <span
            className={`font-medium px-2 py-0.5 rounded-full text-[11px] whitespace-nowrap ${
              trendPositive
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
            }`}
          >
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
