import React from 'react';

export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => {
  return (
    <div className="space-y-3 animate-pulse" role="status" aria-label="Loading clinical data">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="h-14 rounded-xl bg-[#e6f5f2]/60 dark:bg-slate-800/60 border border-[#d6ebe7]/50 dark:border-slate-800" />
      ))}
    </div>
  );
};
