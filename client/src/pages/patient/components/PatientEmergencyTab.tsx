import React from 'react';

export const PatientEmergencyTab: React.FC<{ onDownloadCard: () => void }> = ({ onDownloadCard }) => {
  return (
    <div className="space-y-4 max-w-xl">
      <div>
        <h1 className="text-lg font-semibold text-[#132e2b] dark:text-white">Emergency Contacts</h1>
        <p className="text-xs text-[#4d7872]">24/7 direct hotlines and medical summary card.</p>
      </div>

      <div className="space-y-3">
        <a href="tel:108" className="p-4 bg-white dark:bg-[#0c756e] rounded-xl border border-[#d6ebe7] dark:border-slate-800 flex items-center justify-between hover:bg-[#f8fbfb] transition block">
          <div>
            <div className="text-xs text-[#4d7872]">National Emergency Response</div>
            <div className="text-lg font-semibold text-[#132e2b] dark:text-white">108 (Ambulance)</div>
          </div>
          <span className="text-xs font-medium text-[#0c756e]">Tap to call</span>
        </a>

        <a href="tel:102" className="p-4 bg-white dark:bg-[#0c756e] rounded-xl border border-[#d6ebe7] dark:border-slate-800 flex items-center justify-between hover:bg-[#f8fbfb] transition block">
          <div>
            <div className="text-xs text-[#4d7872]">Maternity & Pediatric Transport</div>
            <div className="text-lg font-semibold text-[#132e2b] dark:text-white">102 (Free Helpline)</div>
          </div>
          <span className="text-xs font-medium text-[#0c756e]">Tap to call</span>
        </a>

        <div className="p-4 bg-white dark:bg-[#0c756e] rounded-xl border border-[#d6ebe7] dark:border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#4d7872]">CarePlus Trauma Desk</div>
            <div className="text-base font-semibold text-[#132e2b] dark:text-white">+91 80 2345 6789</div>
          </div>
          <button
            onClick={onDownloadCard}
            className="px-3 py-1.5 bg-[#0c756e] text-white rounded-lg text-xs font-medium"
          >
            Download Card
          </button>
        </div>
      </div>
    </div>
  );
};
