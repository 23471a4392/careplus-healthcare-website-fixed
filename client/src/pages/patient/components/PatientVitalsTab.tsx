import React from 'react';
import { Trash2 } from 'lucide-react';
import { classifyBloodPressure } from '../../../utils/vitalsTelemetry.ts';

interface PatientVitalsTabProps {
  vitalsList: any[];
  onExportCsv: () => void;
  onOpenAddVital: () => void;
  onDeleteVital: (id: string) => void;
}

export const PatientVitalsTab: React.FC<PatientVitalsTabProps> = ({
  vitalsList,
  onExportCsv,
  onOpenAddVital,
  onDeleteVital
}) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-lg font-semibold text-[#132e2b] dark:text-white">Vitals Tracking</h1>
          <p className="text-xs text-[#4d7872]">Longitudinal biometrics, blood pressure, and glucose history.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onExportCsv}
            className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-[#0c756e] border border-[#d6ebe7] dark:border-slate-700 rounded-lg hover:bg-[#f8fbfb]"
          >
            Export CSV
          </button>
          <button
            onClick={onOpenAddVital}
            className="px-3 py-1.5 text-xs font-medium bg-[#0c756e] hover:bg-[#095e58] text-white rounded-lg"
          >
            + Log Reading
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#0c756e] rounded-xl border border-[#d6ebe7] dark:border-slate-800 overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#f8fbfb] dark:bg-slate-800/50 text-[#4d7872] font-medium uppercase text-[11px] border-b border-[#d6ebe7] dark:border-slate-800">
            <tr>
              <th className="p-3">Timestamp</th>
              <th className="p-3">Metric</th>
              <th className="p-3">Value</th>
              <th className="p-3">Status</th>
              <th className="p-3">Notes</th>
              <th className="p-3 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-normal">
            {vitalsList.map((v) => (
              <tr key={v.id} className="hover:bg-[#f8fbfb]/50 dark:hover:bg-[#095e58]/40">
                <td className="p-3 text-[#4d7872]">{v.date}</td>
                <td className="p-3 font-medium text-[#132e2b] dark:text-white">{v.metric}</td>
                <td className="p-3 font-semibold text-[#132e2b] dark:text-white">{v.value} {v.unit}</td>
                <td className="p-3 text-[#4d7872]">
                  {v.metric === 'Blood Pressure' && String(v.value).includes('/') ? (
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${classifyBloodPressure(String(v.value)).badgeClass}`}>
                      {classifyBloodPressure(String(v.value)).category}
                    </span>
                  ) : (
                    v.status
                  )}
                </td>
                <td className="p-3 text-[#6b9690]">{v.notes}</td>
                <td className="p-3 text-right">
                  <button onClick={() => onDeleteVital(v.id)} className="text-red-500 hover:text-red-700" aria-label="Delete vital">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
