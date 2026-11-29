import React from 'react';

export default function Button({
  children,
  variant = 'secondary',
  size = 'md',
  className = '',
  icon: Icon,
  disabled = false,
  onClick,
  type = 'button',
  ...props
}) {
  const sizeClasses = {
    xs: 'px-2.5 py-1 text-xs font-medium gap-1.5 rounded-md',
    sm: 'px-3 py-1.5 text-xs font-semibold gap-1.5 rounded-lg',
    md: 'px-4 py-2 text-sm font-semibold gap-2 rounded-lg',
    lg: 'px-5 py-2.5 text-sm font-semibold gap-2 rounded-xl'
  };

  // Preserve legacy Neo variant names as aliases so existing callers seamlessly render modern SaaS styles
  const variantMap = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800 border border-indigo-600 shadow-saas-xs dark:bg-indigo-500 dark:hover:bg-indigo-600 dark:border-indigo-500',
    yellow: 'bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800 border border-indigo-600 shadow-saas-xs dark:bg-indigo-500 dark:hover:bg-indigo-600 dark:border-indigo-500',
    dark: 'bg-slate-900 text-white hover:bg-slate-800 border border-slate-900 shadow-saas-xs dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white dark:border-slate-100',
    coral: 'bg-rose-600 text-white hover:bg-rose-700 border border-rose-600 shadow-saas-xs dark:bg-rose-500 dark:hover:bg-rose-600',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 border border-rose-600 shadow-saas-xs dark:bg-rose-500 dark:hover:bg-rose-600',
    mint: 'bg-emerald-600 text-white hover:bg-emerald-700 border border-emerald-600 shadow-saas-xs dark:bg-emerald-500 dark:hover:bg-emerald-600',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700 border border-emerald-600 shadow-saas-xs',
    blue: 'bg-sky-600 text-white hover:bg-sky-700 border border-sky-600 shadow-saas-xs',
    secondary: 'bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 border border-slate-200 shadow-saas-xs dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700/80',
    white: 'bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 border border-slate-200 shadow-saas-xs dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700/80',
    outline: 'bg-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent dark:text-slate-300 dark:hover:bg-slate-800'
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center transition-all duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${
        sizeClasses[size] || sizeClasses.md
      } ${variantMap[variant] || variantMap.secondary} ${
        disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
      } ${className}`}
      {...props}
    >
      {Icon && <Icon className={size === 'xs' || size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />}
      {children}
    </button>
  );
}
