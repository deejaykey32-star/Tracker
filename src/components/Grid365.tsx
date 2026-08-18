import React from 'react';
import { BlogPostItem } from '../types';
import { 
  BookOpen, 
  FileCheck2, 
  Edit3
} from 'lucide-react';

interface Grid365Props {
  posts: BlogPostItem[];
  onToggleRead: (id: string) => void;
  onToggleCorrected: (id: string) => void;
  onOpenModal: (post: BlogPostItem) => void;
  todayPostId?: string | null;
}

export const Grid365: React.FC<Grid365Props> = ({
  posts,
  onToggleRead,
  onToggleCorrected,
  onOpenModal,
  todayPostId,
}) => {
  if (posts.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 my-6">
        <p className="text-slate-500 font-medium text-sm">Brak wpisów spełniających wybrane kryteria.</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4">
        {posts.map((post) => {
          const isToday = todayPostId === post.id;
          const isFullyDone = post.read && post.corrected;

          let cardStyle = 'bg-white border-slate-200 hover:border-slate-300';
          if (isFullyDone) {
            cardStyle = 'bg-emerald-50/40 border-emerald-300 shadow-2xs';
          } else if (post.corrected) {
            cardStyle = 'bg-emerald-50/30 border-emerald-200';
          } else if (post.read) {
            cardStyle = 'bg-sky-50/40 border-sky-300';
          }

          return (
            <div
              key={post.id}
              id={`post-${post.id}`}
              className={`relative rounded-2xl border p-4 transition-all flex flex-col justify-between ${cardStyle} ${
                isToday ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-slate-50' : ''
              }`}
            >
              {/* Tile Header: Day # & Date label */}
              <div>
                <div className="flex items-center justify-between gap-1.5 mb-2.5">
                  <div className="flex items-center space-x-1.5">
                    <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-white text-[11px] font-bold tracking-tight">
                      #{post.dayNumber}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {post.dayMonthLabel}
                    </span>
                  </div>

                  {isToday && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold bg-indigo-600 text-white shadow-2xs">
                      DZISIAJ
                    </span>
                  )}
                </div>

                {/* Title and Notes indicator */}
                <div 
                  onClick={() => onOpenModal(post)}
                  className="cursor-pointer hover:text-indigo-600 transition-colors mb-3.5 group/title"
                >
                  <p className="text-xs font-medium text-slate-800 line-clamp-2 leading-snug">
                    {post.title || `Wpis #${post.dayNumber}`}
                  </p>
                  {post.notes && (
                    <span className="inline-block mt-1 text-[10px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 font-medium">
                      📝 Notatka
                    </span>
                  )}
                </div>
              </div>

              {/* Checkboxes Row (Mobile First: 44px minimum touch targets) */}
              <div className="pt-2.5 border-t border-slate-100 space-y-1">
                {/* Checkbox 1: Przeczytane */}
                <label className="min-h-[40px] flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-slate-100/70 active:bg-slate-200/50 cursor-pointer transition-colors select-none">
                  <span className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
                    <BookOpen className={`w-4 h-4 ${post.read ? 'text-sky-600' : 'text-slate-400'}`} />
                    <span>Przeczytane</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={post.read}
                    onChange={() => onToggleRead(post.id)}
                    className="w-5 h-5 rounded-md border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer accent-sky-600"
                  />
                </label>

                {/* Checkbox 2: Poprawione */}
                <label className="min-h-[40px] flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-slate-100/70 active:bg-slate-200/50 cursor-pointer transition-colors select-none">
                  <span className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
                    <FileCheck2 className={`w-4 h-4 ${post.corrected ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <span>Poprawione</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={post.corrected}
                    onChange={() => onToggleCorrected(post.id)}
                    className="w-5 h-5 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                  />
                </label>

                {/* Footer Edit Button */}
                <div className="pt-1.5 flex items-center justify-end">
                  <button
                    onClick={() => onOpenModal(post)}
                    className="text-xs font-semibold text-slate-500 hover:text-indigo-600 active:text-indigo-700 flex items-center space-x-1 cursor-pointer py-1 px-2 rounded-lg hover:bg-slate-100"
                    title="Edytuj opisy i notatki"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edytuj</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
