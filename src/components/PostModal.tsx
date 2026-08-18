import React, { useState, useEffect } from 'react';
import { BlogPostItem } from '../types';
import { 
  X, 
  BookOpen, 
  FileCheck2, 
  ExternalLink, 
  Save, 
  ChevronLeft, 
  ChevronRight
} from 'lucide-react';

interface PostModalProps {
  post: BlogPostItem | null;
  onClose: () => void;
  onSave: (updated: BlogPostItem) => void;
  onNavigatePrev?: () => void;
  onNavigateNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export const PostModal: React.FC<PostModalProps> = ({
  post,
  onClose,
  onSave,
  onNavigatePrev,
  onNavigateNext,
  hasPrev,
  hasNext,
}) => {
  if (!post) return null;

  const [title, setTitle] = useState(post.title || '');
  const [notes, setNotes] = useState(post.notes || '');
  const [url, setUrl] = useState(post.url || '');
  const [read, setRead] = useState(post.read);
  const [corrected, setCorrected] = useState(post.corrected);

  useEffect(() => {
    setTitle(post.title || '');
    setNotes(post.notes || '');
    setUrl(post.url || '');
    setRead(post.read);
    setCorrected(post.corrected);
  }, [post]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...post,
      title,
      notes,
      url,
      read,
      corrected,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-t-3xl sm:rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-600 font-bold text-xs shrink-0">
              Dzień #{post.dayNumber}
            </span>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>{post.dayMonthLabel}</span>
              </h3>
              <p className="text-xs text-slate-400">Edycja wpisu</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {onNavigatePrev && (
              <button
                type="button"
                disabled={!hasPrev}
                onClick={onNavigatePrev}
                className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                title="Poprzedni dzień"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            {onNavigateNext && (
              <button
                type="button"
                disabled={!hasNext}
                onClick={onNavigateNext}
                className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                title="Następny dzień"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer ml-1 min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
          {/* Status Checkboxes */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
            <label className="min-h-[44px] flex items-center space-x-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={read}
                onChange={(e) => setRead(e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer accent-sky-600 shrink-0"
              />
              <span className="flex items-center space-x-1.5 text-xs font-bold text-slate-800">
                <BookOpen className={`w-4 h-4 ${read ? 'text-sky-600' : 'text-slate-400'}`} />
                <span>Przeczytane</span>
              </span>
            </label>

            <label className="min-h-[44px] flex items-center space-x-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={corrected}
                onChange={(e) => setCorrected(e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer accent-emerald-600 shrink-0"
              />
              <span className="flex items-center space-x-1.5 text-xs font-bold text-slate-800">
                <FileCheck2 className={`w-4 h-4 ${corrected ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>Poprawione</span>
              </span>
            </label>
          </div>

          {/* Title Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Tytuł wpisu / Temat
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Wprowadź tytuł artykułu..."
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* URL Link */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Link do wpisu na blogu (opcjonalnie)
            </label>
            <div className="relative">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://mojblog.pl/wpis-25-grudnia"
                className="w-full min-h-[44px] px-3.5 py-2.5 pr-10 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              {url && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-600 hover:text-indigo-800 p-1"
                >
                  <ExternalLink className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>

          {/* Notes / Comments */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Notatki i uwagi do poprawki
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="np. Poprawić błędy ortograficzne w akapicie 2, zaktualizować linki, dodać nowe zdjęcie..."
              className="w-full p-3.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
            />
          </div>

          {/* Footer buttons */}
          <div className="pt-3 flex items-center justify-end space-x-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
            >
              Anuluj
            </button>

            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center space-x-1.5 px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Zapisz zmiany</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
