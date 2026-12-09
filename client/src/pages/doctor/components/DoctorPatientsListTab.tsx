import React from 'react';

interface DoctorPatientsListTabProps {
  patients: any[];
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onViewProfile: (patientId: string, patientName: string) => void;
}

export const DoctorPatientsListTab: React.FC<DoctorPatientsListTabProps> = ({
  patients,
  searchQuery,
  onSearchChange,
  onViewProfile
}) => {
  const filtered = patients.filter(
    (p) => !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-lg font-bold text-[#132e2b] dark:text-white">Assigned Patients Directory</h1>
          <p className="text-xs text-[#4d7872]">Patients under your direct clinical care and observation.</p>
        </div>
        <input
          type="text"
          placeholder="Search patients..."
          aria-label="Search assigned patients"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-lg border border-[#d6ebe7] bg-white w-48 font-medium"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((p) => (
          <div key={p.id} className="p-4 rounded-xl border border-[#d6ebe7] bg-white dark:bg-slate-900 flex justify-between items-center">
            <div>
              <h4 className="font-bold text-sm text-[#132e2b] dark:text-white">{p.name}</h4>
              <p className="text-xs text-[#4d7872]">{p.phone || p.email || 'Registered Patient'}</p>
              <p className="text-[11px] text-[#6b9690] mt-1">Last consultation: {p.lastVisit}</p>
            </div>
            <button
              onClick={() => onViewProfile(p.id, p.name)}
              className="px-3 py-1.5 bg-[#0c756e] hover:bg-[#095e58] text-white rounded-lg text-xs font-semibold"
            >
              View Profile
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
