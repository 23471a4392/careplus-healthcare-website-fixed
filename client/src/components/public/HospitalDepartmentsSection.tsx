import React from 'react';
import { ArrowRight } from 'lucide-react';

interface DepartmentItem {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
  doc: string;
}

interface HospitalDepartmentsSectionProps {
  departments: DepartmentItem[];
  onOpenSignIn: () => void;
}

export const HospitalDepartmentsSection: React.FC<HospitalDepartmentsSectionProps> = ({ departments, onOpenSignIn }) => {
  return (
    <section id="departments" className="bg-white py-16 px-6 sm:px-12 border-y border-slate-100">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0c756e]">Specialized Centers</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#132e2b] tracking-tight mt-1">Clinical Departments</h2>
          </div>
          <button
            onClick={onOpenSignIn}
            className="text-xs font-bold text-[#0c756e] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All OPD Schedules</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((d, i) => {
            const Icon = d.icon;
            return (
              <div key={i} className="p-6 rounded-2xl bg-[#f8fbfb] border border-[#d6ebe7] hover:border-[#0c756e] transition space-y-3 group">
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 rounded-xl bg-white text-[#0c756e] border border-[#cbe7e2] flex items-center justify-center shadow-xs">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white text-[#0c756e] border border-[#cbe7e2]">
                    {d.doc}
                  </span>
                </div>
                <h3 className="font-bold text-sm text-[#132e2b] group-hover:text-[#0c756e] transition">{d.name}</h3>
                <p className="text-xs text-[#4d7872] leading-relaxed">{d.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
