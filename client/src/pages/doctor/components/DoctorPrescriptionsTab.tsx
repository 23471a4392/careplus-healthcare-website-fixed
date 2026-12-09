import React from 'react';
import { Plus } from 'lucide-react';

interface DoctorPrescriptionsTabProps {
  prescriptions: any[];
  doctorName: string;
  doctorDepartment: string;
  onIssueNew: () => void;
  onPrintRx: (printable: any) => void;
  onViewPatientProfile: (patientId: string, patientName: string) => void;
}

export const DoctorPrescriptionsTab: React.FC<DoctorPrescriptionsTabProps> = ({
  prescriptions,
  doctorName,
  doctorDepartment,
  onIssueNew,
  onPrintRx,
  onViewPatientProfile
}) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-lg font-bold text-[#132e2b] dark:text-white">Prescription Management</h1>
          <p className="text-xs text-[#4d7872]">Medications issued by your desk to the hospital pharmacy.</p>
        </div>
        <button
          onClick={onIssueNew}
          className="px-3.5 py-1.5 bg-[#0c756e] hover:bg-[#095e58] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Issue Prescription</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#d6ebe7] dark:border-slate-800 overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#eef6f5] text-[#234c47] font-semibold border-b border-[#d6ebe7]">
            <tr>
              <th className="p-3.5">Patient</th>
              <th className="p-3.5">Medications</th>
              <th className="p-3.5">Instructions</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef6f5]">
            {prescriptions.map((rx) => (
              <tr key={rx.id} className="hover:bg-[#f8fbfb]">
                <td className="p-3.5 font-bold text-[#132e2b] dark:text-white">{rx.patientName}</td>
                <td className="p-3.5 font-semibold text-[#0c756e]">
                  {rx.medications.map((m: any) => `${m.name} (${m.dosage})`).join(', ')}
                </td>
                <td className="p-3.5 text-[#4d7872]">{rx.instructions}</td>
                <td className="p-3.5">
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                      rx.status === 'DISPENSED'
                        ? 'bg-[#e6f5f2] text-[#0c756e] border-[#cbe7e2]'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {rx.status}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() =>
                        onPrintRx({
                          id: rx.id,
                          patientName: rx.patientName,
                          patientId: rx.patientId,
                          doctorName,
                          doctorSpecialty: doctorDepartment,
                          date: new Date(rx.createdAt || Date.now()).toLocaleDateString(),
                          medications: (rx.medications || []).map((m: any) => ({
                            name: m.name,
                            dosage: m.dosage,
                            frequency: m.schedule || 'Daily',
                            duration: `${m.durationDays || 30} days`
                          })),
                          notes: rx.instructions
                        })
                      }
                      className="text-xs px-2 py-1 rounded bg-[#e6f5f2] text-[#0c756e] font-semibold hover:bg-[#d8efe9]"
                    >
                      Print Rx
                    </button>
                    <button
                      onClick={() => onViewPatientProfile(rx.patientId, rx.patientName)}
                      className="text-[#0c756e] font-semibold hover:underline"
                    >
                      Patient Profile
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
