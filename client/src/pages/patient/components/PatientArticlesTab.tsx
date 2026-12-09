import React from 'react';
import { Bookmark } from 'lucide-react';

interface PatientArticlesTabProps {
  articles: any[];
  bookmarkedArticles: Record<string, boolean>;
  onReadArticle: (article: any) => void;
  onToggleBookmark: (article: any) => void;
}

export const PatientArticlesTab: React.FC<PatientArticlesTabProps> = ({
  articles,
  bookmarkedArticles,
  onReadArticle,
  onToggleBookmark
}) => {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-[#132e2b] dark:text-white">Health Articles</h1>
        <p className="text-xs text-[#4d7872]">Clinical guides authored by licensed physicians.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {articles.map((art) => (
          <div key={art.id} className="bg-white dark:bg-[#0c756e] rounded-xl border border-[#d6ebe7] dark:border-slate-800 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="h-40 overflow-hidden">
                <img src={art.image} alt={art.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-4">
                <span className="text-[10px] text-[#6b9690]">{art.category} · {art.author}</span>
                <h3 className="font-semibold text-sm text-[#132e2b] dark:text-white mt-1">{art.title}</h3>
                <p className="text-xs text-[#4d7872] mt-1 line-clamp-2 leading-relaxed">{art.summary}</p>
              </div>
            </div>

            <div className="p-4 pt-0 flex items-center justify-between gap-2">
              <button
                onClick={() => onReadArticle(art)}
                className="flex-1 py-1.5 bg-[#0c756e] hover:bg-[#095e58] text-white font-medium text-xs rounded-lg transition"
              >
                Read Article
              </button>
              <button
                onClick={() => onToggleBookmark(art)}
                aria-label="Toggle bookmark"
                className={`p-1.5 rounded-lg border text-xs ${
                  bookmarkedArticles[art.id] ? 'border-teal-400 text-[#0c756e] bg-[#e6f5f2]' : 'border-[#d6ebe7] text-[#6b9690]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
