import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useSocket } from '../../context/SocketContext.tsx';
import { operationsApi } from '../../services/operationsApi.ts';
import { StatCard } from '../../components/ui/StatCard.tsx';
import { StatusBadge } from '../../components/ui/StatusBadge.tsx';
import { ShieldCheck, Users, Activity, Server } from 'lucide-react';

export const SuperAdminDashboard: React.FC = () => {
  const { user, token } = useAuth();
  const { showToast } = useSocket();
  const [telemetry, setTelemetry] = useState<any | null>(null);
  const [compliance, setCompliance] = useState<any | null>(null);
  const [usersList, setUsersList] = useState<any[]>([]);

  const fetchGovernanceData = async () => {
    if (!token) return;
    try {
      const [telRes, compRes, usersRes] = await Promise.all([
        operationsApi.getAdminTelemetry(token),
        operationsApi.getComplianceSummary(token),
        operationsApi.getAdminUsers(token)
      ]);
      if (telRes.success) setTelemetry(telRes.telemetry);
      if (compRes.success) setCompliance(compRes.report);
      if (usersRes.success) setUsersList(usersRes.users || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchGovernanceData();
  }, [token]);

  const handleToggleUser = async (targetUser: any) => {
    try {
      await operationsApi.toggleUserStatus(targetUser.id, !targetUser.isActive, token);
      showToast('Account Updated', `${targetUser.email} marked ${!targetUser.isActive ? 'ACTIVE' : 'DISABLED'}.`, 'success');
      fetchGovernanceData();
    } catch (err: any) {
      showToast('Governance Error', err.message, 'alert');
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="pb-4 border-b border-[#d6ebe7]">
        <h1 className="text-xl font-bold text-[#132e2b]">{user?.name}</h1>
        <p className="text-xs text-[#4d7872]">Global System Governance, Security Telemetry & Multi-Tenant Administration</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Registered Accounts" value={usersList.length} icon={<Users className="w-4 h-4" />} />
        <StatCard label="Compliance Status" value={compliance?.governanceStatus || 'VERIFIED'} icon={<ShieldCheck className="w-4 h-4" />} accent="emerald" />
        <StatCard label="Active Admissions" value={telemetry?.activeAdmissions ?? 0} icon={<Activity className="w-4 h-4" />} accent="amber" />
        <StatCard label="Process Memory" value={`${telemetry?.memoryRssMb ?? 0} MB`} icon={<Server className="w-4 h-4" />} accent="blue" />
      </div>

      <div className="bg-white rounded-xl border border-[#d6ebe7] p-5 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#234c47]">User Directory & RBAC Access Control</h3>
        <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
          {usersList.map((u) => (
            <div key={u.id} className="py-2.5 flex flex-wrap justify-between items-center gap-2">
              <div>
                <span className="font-bold text-[#132e2b]">{u.firstName} {u.lastName}</span>{' '}
                <span className="text-slate-400">({u.email})</span>
                <div className="mt-0.5 flex items-center gap-2">
                  <StatusBadge status={u.roleName} />
                  <StatusBadge status={u.isActive ? 'ACTIVE' : 'DISABLED'} />
                </div>
              </div>
              {u.id !== user?.id && (
                <button
                  onClick={() => handleToggleUser(u)}
                  className="px-3 py-1 rounded-lg border border-[#d6ebe7] hover:bg-[#f8fbfb] text-[#0c756e] font-semibold cursor-pointer"
                >
                  {u.isActive ? 'Suspend' : 'Activate'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
