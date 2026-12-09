import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

const STATUS_STYLE_MAP: Record<string, string> = {
  CONFIRMED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  APPROVED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  COMPLETED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  PAID: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  AVAILABLE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  ACTIVE: 'bg-teal-50 text-teal-800 border-teal-200',
  DISPENSED: 'bg-teal-50 text-teal-800 border-teal-200',
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  PARTIAL: 'bg-amber-50 text-amber-800 border-amber-200',
  REQUESTED: 'bg-amber-50 text-amber-800 border-amber-200',
  PENDING_APPROVAL: 'bg-amber-50 text-amber-800 border-amber-200',
  PROCESSING: 'bg-blue-50 text-blue-800 border-blue-200',
  ACCEPTED: 'bg-blue-50 text-blue-800 border-blue-200',
  OCCUPIED: 'bg-rose-50 text-rose-800 border-rose-200',
  REJECTED: 'bg-rose-50 text-rose-800 border-rose-200',
  CANCELLED: 'bg-rose-50 text-rose-800 border-rose-200',
  CRITICAL: 'bg-red-100 text-red-900 border-red-300',
  DISCHARGED: 'bg-slate-100 text-slate-700 border-slate-200',
  MAINTENANCE: 'bg-slate-100 text-slate-700 border-slate-200'
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const key = (status || '').toUpperCase();
  const styleClass = STATUS_STYLE_MAP[key] || 'bg-slate-50 text-slate-700 border-slate-200';
  const paddingClass = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2 py-0.5 text-[10px]';

  return (
    <span className={`inline-flex items-center rounded-full border font-bold tracking-wide uppercase ${paddingClass} ${styleClass}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
};
