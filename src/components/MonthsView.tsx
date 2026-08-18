import React from 'react';
import { BlogPostItem } from '../types';
import { groupPostsByMonth } from '../utils/dateUtils';
import { 
  BookOpen, 
  FileCheck2, 
  Edit3
} from 'lucide-react';

interface MonthsViewProps {
  posts: BlogPostItem[];
  onToggleRead: (id: string) => void;
  onToggleCorrected: (id: string) => void;
  onOpenModal: (post: BlogPostItem) => void;
  onBatchMonthUpdate: (monthKey: string, field: 'read' | 'corrected', value: boolean) => void;
  todayPostId?: string | null;
}

export const MonthsView: React.FC<MonthsViewProps> = ({
  posts,
  onToggleRead,
  onToggleCorrected,
  onOpenModal,
  onBatchMonthUpdate,
  todayPostId,
}) => {
  const monthGroups = groupPostsByMonth(posts);

  if (monthGroups.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 my-6">
        <p className="text-slate-500 font-medium text-sm">Brak wpisów dla wybranych filtrów.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {monthGroups.map((group) => {
        const readPct = Math.round((group.readCount / group.total) * 100);
        const correctedPct = Math.round((group.correctedCount / group.total) * 100);
        const allRead = group.readCount === group.total;
        const allCorrected = group.correctedCount === group.total;

        return (
          <div
            key={group.monthKey}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs"
          >
            {/* Month Header Banner */}
            <div className="bg-slate-900 text-white p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center space-x-3">
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                    {group.monthName}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                    {group.total} wpisów
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Zakres: {group.items[0]?.dayMonthLabel} — {group.items[group.items.length - 1]?.dayMonthLabel}
                </p>
              </div>

              {/* Progress & Batch Actions for this month */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {/* Mini Stats */}
                <div className="flex items-center space-x-3 text-xs font-medium bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700">
                  <span className="text-sky-300 flex items-center space-x-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Przeczytane: {group.readCount}/{group.total}</span>
                  </span>
                  <span className="text-emerald-300 flex items-center space-x-1">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>Poprawione: {group.correctedCount}/{group.total}</span>
                  </span>
                </div>

                {/* Batch Month Buttons */}
                <div className="flex items-center space-x-2 w-full sm:w-auto">
                  <button
                    onClick={() => onBatchMonthUpdate(group.monthKey, 'read', !allRead)}
                    className={`flex-1 sm:flex-initial min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      allRead
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30 hover:bg-sky-500/30'
                        : 'bg-sky-600 text-white hover:bg-sky-500 active:bg-sky-700'
                    }`}
                  >
                    {allRead ? 'Cofnij przeczytane' : 'Oznacz przeczytane'}
                  </button>

                  <button
                    onClick={() => onBatchMonthUpdate(group.monthKey, 'corrected', !allCorrected)}
                    className={`flex-1 sm:flex-initial min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      allCorrected
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                        : 'bg-emerald-600 text-white hover:bg-emerald-500 active:bg-emerald-700'
                    }`}
                  >
                    {allCorrected ? 'Cofnij poprawione' : 'Oznacz poprawione'}
                  </button>
                </div>
              </div>
            </div>

            {/* Grid of Posts inside this month */}
            <div className="p-4 sm:p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {group.items.map((post) => {
                  const isToday = todayPostId === post.id;
                  const isFullyDone = post.read && post.corrected;

                  return (
                    <div
                      key={post.id}
                      id={`post-${post.id}`}
                      className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between ${
                        isFullyDone
                          ? 'bg-emerald-50/40 border-emerald-300'
                          : post.read
                          ? 'bg-sky-50/40 border-sky-300'
                          : post.corrected
                          ? 'bg-emerald-50/30 border-emerald-200'
                          : 'bg-slate-50/60 border-slate-200 hover:border-slate-300'
                      } ${isToday ? 'ring-2 ring-indigo-500 ring-offset-2' : ''}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-2">
                          <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-bold">
                            #{post.dayNumber}
                          </span>
                          <span className="text-xs font-bold text-slate-800">
                            {post.dayMonthLabel}
                          </span>
                        </div>

                        <p
                          onClick={() => onOpenModal(post)}
                          className="text-xs font-medium text-slate-800 hover:text-indigo-600 cursor-pointer line-clamp-2 mb-2"
                        >
                          {post.title || `Wpis #${post.dayNumber}`}
                        </p>
                      </div>

                      {/* Checkbox controls with 40px touch height */}
                      <div className="pt-2 border-t border-slate-200/60 space-y-1">
                        <label className="min-h-[38px] flex items-center justify-between px-2 py-1 rounded-lg hover:bg-slate-100/70 cursor-pointer select-none">
                          <span className="flex items-center space-x-1.5 text-xs font-medium text-slate-700">
                            <BookOpen className={`w-3.5 h-3.5 ${post.read ? 'text-sky-600' : 'text-slate-400'}`} />
                            <span>Przeczytane</span>
                          </span>
                          <input
                            type="checkbox"
                            checked={post.read}
                            onChange={() => onToggleRead(post.id)}
                            className="w-4 h-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer accent-sky-600"
                          />
                        </label>

                        <label className="min-h-[38px] flex items-center justify-between px-2 py-1 rounded-lg hover:bg-slate-100/70 cursor-pointer select-none">
                          <span className="flex items-center space-x-1.5 text-xs font-medium text-slate-700">
                            <FileCheck2 className={`w-3.5 h-3.5 ${post.corrected ? 'text-emerald-600' : 'text-slate-400'}`} />
                            <span>Poprawione</span>
                          </span>
                          <input
                            type="checkbox"
                            checked={post.corrected}
                            onChange={() => onToggleCorrected(post.id)}
                            className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
