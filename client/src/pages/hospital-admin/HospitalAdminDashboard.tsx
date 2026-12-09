import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useSocket } from '../../context/SocketContext.tsx';
import { StatCard } from '../../components/ui/StatCard.tsx';
import { StatusBadge } from '../../components/ui/StatusBadge.tsx';
import { Bed, Users, Stethoscope, Calendar } from 'lucide-react';

export const HospitalAdminDashboard: React.FC = () => {
  const { user, token } = useAuth();
  const { showToast, realtimeVersion } = useSocket();
  const [stats, setStats] = useState<any | null>(null);
  const [beds, setBeds] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [bedFilter, setBedFilter] = useState('ALL');

  const fetchAdminData = async () => {
    if (!token) return;
    try {
      const [resStats, resBeds, resLogs] = await Promise.all([
        fetch('/api/hospital/overview', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
        fetch('/api/hospital/beds', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
        fetch('/api/hospital/audit-logs', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json())
      ]);
      if (resStats.success) setStats(resStats.stats);
      if (resBeds.success) setBeds(resBeds.beds || []);
      if (resLogs.success) setAuditLogs(resLogs.logs || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [token, realtimeVersion]);

  const handleBroadcastEmergency = async () => {
    try {
      const res = await fetch('/api/hospital/emergency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: 'Code Blue Trauma Alert', severity: 'CRITICAL' })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Alert Dispatched', 'Clinical trauma teams notified.', 'alert');
      }
    } catch (err: any) {
      showToast('Error', err.message, 'alert');
    }
  };

  const filteredBeds = beds.filter((b) => bedFilter === 'ALL' || b.status === bedFilter);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-[#d6ebe7] dark:border-slate-800">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">{user?.name}</h1>
          <p className="text-xs text-slate-500">Hospital Administration & Operations Center</p>
        </div>
        <button
          onClick={handleBroadcastEmergency}
          className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-medium cursor-pointer"
        >
          Broadcast Emergency
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Registered Patients" value={stats?.totalPatients ?? 0} icon={<Users className="w-4 h-4" />} />
        <StatCard label="On-Duty Doctors" value={stats?.totalDoctors ?? 0} icon={<Stethoscope className="w-4 h-4" />} accent="blue" />
        <StatCard label="Bed Occupancy" value={`${stats?.occupiedBeds ?? 0} / ${stats?.totalBeds ?? 0}`} icon={<Bed className="w-4 h-4" />} accent="amber" />
        <StatCard label="Total Appointments" value={stats?.totalAppointments ?? 0} icon={<Calendar className="w-4 h-4" />} accent="emerald" />
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-[#d6ebe7] dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Hospital Bed Availability ({filteredBeds.length})
          </h3>
          <div className="flex gap-1.5 text-[11px]">
            {['ALL', 'AVAILABLE', 'OCCUPIED'].map((st) => (
              <button
                key={st}
                onClick={() => setBedFilter(st)}
                className={`px-2.5 py-1 rounded-lg font-semibold ${
                  bedFilter === st ? 'bg-[#0c756e] text-white' : 'bg-[#f8fbfb] text-[#4d7872] border border-[#d6ebe7]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {filteredBeds.map((b) => (
            <div key={b.id} className="p-3 bg-[#f8fbfb] dark:bg-slate-800/50 rounded-lg border border-[#eef6f5] dark:border-slate-800 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-slate-500 font-semibold">Room {b.roomNumber} · {b.bedNumber}</span>
                <StatusBadge status={b.status} />
              </div>
              <div className="text-xs font-medium text-slate-900 dark:text-white">{b.currentPatient || 'Ready for Intake'}</div>
              <div className="text-[10px] text-slate-400">{b.department} · {b.roomType}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-[#d6ebe7] dark:border-slate-800 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Recent Security & Clinical Audit Trail ({auditLogs.length})
        </h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto text-xs">
          {auditLogs.slice(0, 15).map((log) => (
            <div key={log.id} className="py-2 flex justify-between items-center gap-2">
              <div>
                <span className="font-semibold text-[#0c756e]">{log.action}</span> ·{' '}
                <span className="text-slate-700 dark:text-slate-300">{log.resource}</span>{' '}
                <span className="text-slate-400">by {log.user}</span>
              </div>
              <span className="text-[10px] text-slate-400 shrink-0">{new Date(log.timestamp).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
