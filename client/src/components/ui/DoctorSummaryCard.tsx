import React from 'react';
import { getInitials } from '../../utils/formatters.ts';

interface DoctorSummaryCardProps {
  name: string;
  specialty: string;
  experience?: string;
  rating?: number | string;
  bio?: string;
  onViewProfile?: () => void;
  onBook?: () => void;
}

export const DoctorSummaryCard: React.FC<DoctorSummaryCardProps> = React.memo(
  ({ name, specialty, experience, rating, bio, onViewProfile, onBook }) => {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-[#d6ebe7] dark:border-slate-800 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-[#e6f5f2] border border-[#0c756e] text-[#0c756e] flex items-center justify-center font-bold text-xs">
              {getInitials(name)}
            </div>
            <div>
              <h3 className="font-semibold text-sm text-[#132e2b] dark:text-white">{name}</h3>
              <p className="text-xs text-[#0c756e] font-medium">{specialty}</p>
              {(rating || experience) && (
                <p className="text-[11px] text-[#6b9690]">
                  {rating ? `★ ${rating}` : ''} {rating && experience ? '·' : ''} {experience || ''}
                </p>
              )}
            </div>
          </div>
          {bio && <p className="text-xs text-[#4d7872] line-clamp-2 leading-relaxed">{bio}</p>}
        </div>

        {(onViewProfile || onBook) && (
          <div className="flex gap-2">
            {onViewProfile && (
              <button
                onClick={onViewProfile}
                className="flex-1 py-1.5 text-xs font-medium bg-[#e6f5f2] hover:bg-[#d8efe9] text-[#234c47] rounded-lg transition"
              >
                Profile
              </button>
            )}
            {onBook && (
              <button
                onClick={onBook}
                className="flex-1 py-1.5 bg-[#0c756e] hover:bg-[#095e58] text-white rounded-lg font-medium text-xs transition"
              >
                Book Visit
              </button>
            )}
          </div>
        )}
      </div>
    );
  }
);
