import React from 'react';

interface DoctorItem {
  name: string;
  title: string;
  dept: string;
  rating: string;
  desc: string;
}

interface HospitalDoctorsSectionProps {
  doctors: DoctorItem[];
  onBookVisit: () => void;
}

export const HospitalDoctorsSection: React.FC<HospitalDoctorsSectionProps> = ({ doctors, onBookVisit }) => {
  return (
    <section id="doctors" className="py-16 px-6 sm:px-12 max-w-6xl mx-auto space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#0c756e]">Medical Faculty</span>
        <h2 className="text-2xl sm:text-3xl font-black text-[#132e2b] tracking-tight">Our Leading Medical Specialists</h2>
        <p className="text-xs text-[#4d7872] leading-relaxed">
          Consult with verified experts across diverse medical and surgical disciplines.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {doctors.map((doc, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 border border-[#d6ebe7] shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-[#e6f5f2] border border-[#0c756e] text-[#0c756e] flex items-center justify-center font-black text-base shadow-xs mb-3">
                {doc.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </div>
              <div className="flex justify-between items-baseline">
                <h3 className="font-bold text-sm text-[#132e2b]">{doc.name}</h3>
                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">{doc.rating}</span>
              </div>
              <p className="text-xs font-semibold text-[#0c756e] mt-0.5">{doc.title}</p>
              <p className="text-[11px] text-slate-400">{doc.dept}</p>
              <p className="text-xs text-[#4d7872] mt-2.5 leading-relaxed">{doc.desc}</p>
            </div>

            <div className="pt-3 border-t border-[#eef6f5] flex justify-between items-center text-xs">
              <span className="font-semibold text-[#0c756e] bg-[#e6f5f2] px-2 py-0.5 rounded text-[11px]">Available Today</span>
              <button
                onClick={onBookVisit}
                className="px-3 py-1.5 bg-[#0c756e] hover:bg-[#095e58] text-white rounded-lg font-bold text-[11px] cursor-pointer"
              >
                Book Visit
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
