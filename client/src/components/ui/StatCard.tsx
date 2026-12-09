import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  accent?: 'teal' | 'emerald' | 'amber' | 'rose' | 'blue';
}

const ACCENT_MAP = {
  teal: 'text-[#0c756e] bg-[#e6f5f2] border-[#cbe7e2]',
  emerald: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  amber: 'text-amber-700 bg-amber-50 border-amber-200',
  rose: 'text-rose-700 bg-rose-50 border-rose-200',
  blue: 'text-blue-700 bg-blue-50 border-blue-200'
};

export const StatCard: React.FC<StatCardProps> = ({ label, value, subtitle, icon, accent = 'teal' }) => {
  return (
    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-[#d6ebe7] dark:border-slate-800 shadow-xs flex items-start justify-between gap-3">
      <div>
        <span className="text-[11px] font-medium text-[#4d7872] dark:text-slate-400">{label}</span>
        <div className="text-xl font-bold text-[#132e2b] dark:text-white mt-1">{value}</div>
        {subtitle && <div className="text-[10px] text-[#6b9690] mt-0.5">{subtitle}</div>}
      </div>
      {icon && (
        <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${ACCENT_MAP[accent]}`}>
          {icon}
        </div>
      )}
    </div>
  );
};
