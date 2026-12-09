import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useSocket } from '../../context/SocketContext.tsx';
import { operationsApi } from '../../services/operationsApi.ts';
import { StatCard } from '../../components/ui/StatCard.tsx';
import { StatusBadge } from '../../components/ui/StatusBadge.tsx';
import { Bed, UserPlus, CheckCircle } from 'lucide-react';
import { Modal } from '../../components/Modal.tsx';

export const ReceptionistDashboard: React.FC = () => {
  const { user, token } = useAuth();
  const { showToast, realtimeVersion } = useSocket();
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [beds, setBeds] = useState<any[]>([]);
  const [isAdmitOpen, setIsAdmitOpen] = useState(false);
  const [patientId, setPatientId] = useState('');
  const [bedId, setBedId] = useState('');
  const [diagnosis, setDiagnosis] = useState('General Observation & Inpatient Intake');

  const fetchDeskData = async () => {
    if (!token) return;
    try {
      const [admRes, bedsRes] = await Promise.all([
        operationsApi.getAdmissions(token),
        fetch('/api/hospital/beds', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json())
      ]);
      if (admRes.success) setAdmissions(admRes.admissions || []);
      if (bedsRes.success) {
        setBeds(bedsRes.beds || []);
        const firstAvail = (bedsRes.beds || []).find((b: any) => b.status === 'AVAILABLE');
        if (firstAvail && !bedId) setBedId(firstAvail.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDeskData();
  }, [token, realtimeVersion]);

  const handleAdmit = async () => {
    if (!patientId.trim() || !bedId) return;
    try {
      await operationsApi.admitPatient({ patientId: patientId.trim(), bedId, diagnosis }, token);
      showToast('Patient Admitted', 'Bed assigned and inpatient chart opened.', 'success');
      setIsAdmitOpen(false);
      fetchDeskData();
    } catch (err: any) {
      showToast('Admission Error', err.message, 'alert');
    }
  };

  const handleDischarge = async (admissionId: string, patientName: string) => {
    try {
      await operationsApi.dischargePatient(admissionId, token);
      showToast('Discharged', `${patientName} discharged and bed marked available.`, 'success');
      fetchDeskData();
    } catch (err: any) {
      showToast('Error', err.message, 'alert');
    }
  };

  const availableBeds = beds.filter((b) => b.status === 'AVAILABLE');
  const activeAdmissions = admissions.filter((a) => a.status === 'ACTIVE');

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3 pb-4 border-b border-[#d6ebe7]">
        <div>
          <h1 className="text-xl font-bold text-[#132e2b]">{user?.name}</h1>
          <p className="text-xs text-[#4d7872]">Front Desk Intake, Walk-in Registration & Bed Admissions</p>
        </div>
        <button
          onClick={() => setIsAdmitOpen(true)}
          className="px-4 py-2 bg-[#0c756e] hover:bg-[#095e58] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Admit Inpatient</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Active Admissions" value={activeAdmissions.length} icon={<CheckCircle className="w-4 h-4" />} />
        <StatCard label="Available Beds" value={availableBeds.length} icon={<Bed className="w-4 h-4" />} accent="emerald" />
        <StatCard label="Total Hospital Beds" value={beds.length} icon={<Bed className="w-4 h-4" />} accent="blue" />
      </div>

      <div className="bg-white rounded-xl border border-[#d6ebe7] p-5 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#234c47]">Inpatient Admissions Roster</h3>
        <div className="divide-y divide-slate-100 text-xs">
          {admissions.map((adm) => (
            <div key={adm.id} className="py-3 flex flex-wrap justify-between items-center gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <strong className="text-sm text-[#132e2b]">{adm.patientName}</strong>
                  <StatusBadge status={adm.status} />
                </div>
                <p className="text-[#4d7872] mt-0.5">
                  Room {adm.roomNumber} · {adm.bedNumber} ({adm.department}) · Stay: {adm.stayDays} day(s)
                </p>
                <p className="text-[11px] text-[#6b9690]">{adm.diagnosis}</p>
              </div>
              {adm.status === 'ACTIVE' && (
                <button
                  onClick={() => handleDischarge(adm.id, adm.patientName)}
                  className="px-3 py-1.5 bg-[#e6f5f2] hover:bg-[#d6ebe7] text-[#0c756e] rounded-lg font-semibold cursor-pointer"
                >
                  Discharge Patient
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={isAdmitOpen} onClose={() => setIsAdmitOpen(false)} title="Admit Patient to Bed">
        <div className="space-y-3 text-xs">
          <div>
            <label className="font-semibold text-[#234c47]">Patient ID</label>
            <input value={patientId} onChange={(e) => setPatientId(e.target.value)} placeholder="Patient ID" className="w-full p-2 border rounded-lg mt-1" />
          </div>
          <div>
            <label className="font-semibold text-[#234c47]">Select Available Bed</label>
            <select value={bedId} onChange={(e) => setBedId(e.target.value)} className="w-full p-2 border rounded-lg mt-1">
              {availableBeds.map((b) => (
                <option key={b.id} value={b.id}>Room {b.roomNumber} · {b.bedNumber} ({b.department})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-semibold text-[#234c47]">Admission Diagnosis</label>
            <input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} className="w-full p-2 border rounded-lg mt-1" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setIsAdmitOpen(false)} className="px-3 py-1.5 text-slate-500">Cancel</button>
            <button onClick={handleAdmit} className="px-4 py-1.5 bg-[#0c756e] text-white rounded-lg font-semibold">Confirm Admission</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
