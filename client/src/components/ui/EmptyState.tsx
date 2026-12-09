import React from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, icon, action }) => {
  return (
    <div className="p-8 rounded-2xl border border-dashed border-[#cbe7e2] dark:border-slate-700 bg-[#f8fbfb] dark:bg-slate-900/50 text-center space-y-2">
      {icon && <div className="mx-auto w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-[#d6ebe7] dark:border-slate-700 flex items-center justify-center text-[#0c756e]">{icon}</div>}
      <h4 className="text-sm font-semibold text-[#132e2b] dark:text-white">{title}</h4>
      {description && <p className="text-xs text-[#4d7872] dark:text-slate-400 max-w-md mx-auto">{description}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
};
