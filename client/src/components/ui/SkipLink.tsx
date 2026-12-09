import React from 'react';

export const SkipLink: React.FC<{ targetId?: string }> = ({ targetId = 'main-content' }) => {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0c756e] focus:text-white focus:rounded-lg focus:text-xs focus:font-bold focus:shadow-lg"
    >
      Skip to main content
    </a>
  );
};
