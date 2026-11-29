import React from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, max = 5, size = 'sm', showScore = false, className = '' }) {
  const rounded = Math.round(rating);
  const sizeMap = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-4.5 h-4.5',
    lg: 'w-5 h-5'
  };

  const iconClass = sizeMap[size] || sizeMap.sm;

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <div className="flex items-center gap-0.5" aria-label={`${Number(rating).toFixed(1)} out of ${max} stars`}>
        {Array.from({ length: max }).map((_, i) => {
          const filled = i < rounded;
          return (
            <Star
              key={i}
              className={`${iconClass} ${
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700'
              }`}
            />
          );
        })}
      </div>
      {showScore && (
        <span className="font-mono font-semibold text-xs text-slate-700 dark:text-slate-300 tabular-nums">
          {Number(rating).toFixed(1)}
        </span>
      )}
    </div>
  );
}
