import React from 'react';
import { Plus, Download, Trash2 } from 'lucide-react';

interface PatientRecordsTabProps {
  records: any[];
  categoryFilter: string;
  onOpenUpload: () => void;
  onSelectRecord: (record: any) => void;
  onDownloadRecord: (record: any) => void;
  onDeleteRecord: (id: string, title: string) => void;
}

export const PatientRecordsTab: React.FC<PatientRecordsTabProps> = ({
  records,
  categoryFilter,
  onOpenUpload,
  onSelectRecord,
  onDownloadRecord,
  onDeleteRecord
}) => {
  const filtered = records.filter(
    (r) => categoryFilter === 'ALL' || r.category.toLowerCase().includes(categoryFilter.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-lg font-semibold text-[#132e2b] dark:text-white">Health Records</h1>
          <p className="text-xs text-[#4d7872]">Diagnostic reports, discharge documents, and prescriptions.</p>
        </div>
        <button
          onClick={onOpenUpload}
          className="px-3.5 py-1.5 bg-[#0c756e] hover:bg-[#095e58] text-white rounded-lg text-xs font-medium flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Upload Document</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((r) => (
          <div key={r.id} className="bg-white dark:bg-[#0c756e] p-4 rounded-xl border border-[#d6ebe7] dark:border-slate-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#e6f5f2] dark:bg-slate-800 text-[#36615b] dark:text-[#6b9690] font-medium">
                {r.category}
              </span>
              <h3 className="font-semibold text-sm text-[#132e2b] dark:text-white mt-2">{r.title}</h3>
              <p className="text-xs text-[#6b9690] mt-0.5">{r.date} · {r.facility}</p>
              <p className="text-xs text-[#36615b] dark:text-[#6b9690] mt-2 line-clamp-2 leading-relaxed">{r.summary}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#eef6f5] dark:border-slate-800 flex gap-2">
              <button
                onClick={() => onSelectRecord(r)}
                className="flex-1 py-1.5 text-xs font-medium bg-[#e6f5f2] hover:bg-[#d8efe9] dark:bg-slate-800 text-[#234c47] dark:text-slate-200 rounded-lg"
              >
                Details
              </button>
              <button
                onClick={() => onDownloadRecord(r)}
                className="px-2.5 py-1.5 text-xs font-medium border border-[#d6ebe7] dark:border-slate-700 hover:bg-[#f8fbfb] dark:hover:bg-[#095e58] rounded-lg text-[#36615b]"
                title="Download text"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onDeleteRecord(r.id, r.title)}
                className="px-2.5 py-1.5 text-xs font-medium hover:bg-red-50 text-red-600 rounded-lg"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
