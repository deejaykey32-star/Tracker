import React from 'react';
import { BlogPostItem } from '../types';
import { 
  BookOpen, 
  FileCheck2, 
  Edit3, 
  ExternalLink, 
  StickyNote
} from 'lucide-react';

interface ListViewProps {
  posts: BlogPostItem[];
  onToggleRead: (id: string) => void;
  onToggleCorrected: (id: string) => void;
  onOpenModal: (post: BlogPostItem) => void;
  onUpdateTitle: (id: string, newTitle: string) => void;
  todayPostId?: string | null;
}

export const ListView: React.FC<ListViewProps> = ({
  posts,
  onToggleRead,
  onToggleCorrected,
  onOpenModal,
  onUpdateTitle,
  todayPostId,
}) => {
  if (posts.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 my-6">
        <p className="text-slate-500 font-medium text-sm">Brak wpisów dla wybranych filtrów.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Mobile Card List View (Visible on small screens) */}
      <div className="block sm:hidden space-y-3">
        {posts.map((post) => {
          const isToday = todayPostId === post.id;
          const isFullyDone = post.read && post.corrected;

          return (
            <div
              key={post.id}
              id={`post-${post.id}`}
              className={`p-4 rounded-2xl border bg-white shadow-2xs space-y-3 ${
                isFullyDone
                  ? 'bg-emerald-50/30 border-emerald-300'
                  : post.read
                  ? 'bg-sky-50/30 border-sky-300'
                  : 'border-slate-200'
              } ${isToday ? 'ring-2 ring-indigo-500' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-xs font-bold">
                    #{post.dayNumber}
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {post.dayMonthLabel}
                  </span>
                </div>

                {isToday && (
                  <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-bold">
                    DZIŚ
                  </span>
                )}
              </div>

              {/* Title input */}
              <div>
                <input
                  type="text"
                  value={post.title || ''}
                  onChange={(e) => onUpdateTitle(post.id, e.target.value)}
                  placeholder={`Wpis #${post.dayNumber} (${post.dayMonthLabel})`}
                  className="w-full min-h-[44px] bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 text-sm font-medium text-slate-900"
                />
              </div>

              {/* Checkbox row on mobile */}
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                <label className="min-h-[44px] flex items-center justify-between px-3 py-2 bg-slate-50 rounded-xl cursor-pointer">
                  <span className="text-xs font-semibold text-slate-700 flex items-center space-x-1.5">
                    <BookOpen className={`w-4 h-4 ${post.read ? 'text-sky-600' : 'text-slate-400'}`} />
                    <span>Przeczytane</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={post.read}
                    onChange={() => onToggleRead(post.id)}
                    className="w-5 h-5 rounded border-slate-300 text-sky-600 accent-sky-600"
                  />
                </label>

                <label className="min-h-[44px] flex items-center justify-between px-3 py-2 bg-slate-50 rounded-xl cursor-pointer">
                  <span className="text-xs font-semibold text-slate-700 flex items-center space-x-1.5">
                    <FileCheck2 className={`w-4 h-4 ${post.corrected ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <span>Poprawione</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={post.corrected}
                    onChange={() => onToggleCorrected(post.id)}
                    className="w-5 h-5 rounded border-slate-300 text-emerald-600 accent-emerald-600"
                  />
                </label>
              </div>

              {/* Modal Edit button */}
              <div className="flex items-center justify-end pt-1">
                <button
                  onClick={() => onOpenModal(post)}
                  className="min-h-[38px] px-3 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 rounded-xl flex items-center space-x-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Szczegóły / Notatki</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table View (Visible on sm+ screens) */}
      <div className="hidden sm:block bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wider">
                <th className="py-3.5 px-4 w-16">Dzień</th>
                <th className="py-3.5 px-4 w-32">Data</th>
                <th className="py-3.5 px-4">Tytuł wpisu blogowego</th>
                <th className="py-3.5 px-4 text-center w-32">Przeczytane</th>
                <th className="py-3.5 px-4 text-center w-32">Poprawione</th>
                <th className="py-3.5 px-4 text-center w-28">Status</th>
                <th className="py-3.5 px-4 text-right w-24">Akcje</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {posts.map((post) => {
                const isToday = todayPostId === post.id;
                const isFullyDone = post.read && post.corrected;

                let rowClass = 'hover:bg-slate-50/80 transition-colors';
                if (isFullyDone) rowClass = 'bg-emerald-50/20 hover:bg-emerald-50/40';
                else if (post.read) rowClass = 'bg-sky-50/20 hover:bg-sky-50/40';

                return (
                  <tr key={post.id} id={`post-${post.id}`} className={rowClass}>
                    {/* Day Number */}
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-xs inline-block">
                        #{post.dayNumber}
                      </span>
                    </td>

                    {/* Date label */}
                    <td className="py-3 px-4 font-semibold text-slate-800 whitespace-nowrap">
                      <div className="flex items-center space-x-1.5">
                        <span>{post.dayMonthLabel}</span>
                        {isToday && (
                          <span className="px-1.5 py-0.2 rounded bg-indigo-600 text-white text-[10px] font-bold">
                            DZIŚ
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Editable Title */}
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={post.title || ''}
                          onChange={(e) => onUpdateTitle(post.id, e.target.value)}
                          placeholder={`Wpis #${post.dayNumber} (${post.dayMonthLabel})`}
                          className="w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 py-1 text-sm font-medium text-slate-800 focus:outline-hidden focus:bg-white rounded px-1"
                        />
                        {post.notes && (
                          <span
                            title={post.notes}
                            onClick={() => onOpenModal(post)}
                            className="shrink-0 text-amber-700 bg-amber-50 p-1 rounded hover:bg-amber-100 cursor-pointer"
                          >
                            <StickyNote className="w-3.5 h-3.5" />
                          </span>
                        )}
                        {post.url && (
                          <a
                            href={post.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 text-indigo-600 hover:text-indigo-800 p-1"
                            title="Otwórz link do wpisu"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </td>

                    {/* Checkbox Przeczytane */}
                    <td className="py-3 px-4 text-center">
                      <label className="inline-flex items-center space-x-1.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={post.read}
                          onChange={() => onToggleRead(post.id)}
                          className="w-4 h-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer accent-sky-600"
                        />
                        <span className={`text-xs font-medium ${post.read ? 'text-sky-700 font-semibold' : 'text-slate-500'}`}>
                          Tak
                        </span>
                      </label>
                    </td>

                    {/* Checkbox Poprawione */}
                    <td className="py-3 px-4 text-center">
                      <label className="inline-flex items-center space-x-1.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={post.corrected}
                          onChange={() => onToggleCorrected(post.id)}
                          className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                        />
                        <span className={`text-xs font-medium ${post.corrected ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                          Tak
                        </span>
                      </label>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {isFullyDone ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                          Poprawiony
                        </span>
                      ) : post.read ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800">
                          Przeczytany
                        </span>
                      ) : post.corrected ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                          Poprawiony
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                          Do zrobienia
                        </span>
                      )}
                    </td>

                    {/* Edit action */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onOpenModal(post)}
                        className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Szczegóły wpisu / edycja"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
