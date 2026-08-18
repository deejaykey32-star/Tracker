import React, { useState } from 'react';
import { X, CheckSquare, SlidersHorizontal, BookOpen, FileCheck2 } from 'lucide-react';

interface BatchActionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableMonths: string[];
  onApplyBatchAction: (target: 'all' | string, action: 'mark_read' | 'unmark_read' | 'mark_corrected' | 'unmark_corrected' | 'mark_both' | 'unmark_both') => void;
}

export const BatchActionsModal: React.FC<BatchActionsModalProps> = ({
  isOpen,
  onClose,
  availableMonths,
  onApplyBatchAction,
}) => {
  if (!isOpen) return null;

  const [selectedTarget, setSelectedTarget] = useState<string>('all');

  const handleApply = (action: 'mark_read' | 'unmark_read' | 'mark_corrected' | 'unmark_corrected' | 'mark_both' | 'unmark_both') => {
    onApplyBatchAction(selectedTarget, action);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-t-3xl sm:rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <SlidersHorizontal className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">Akcje masowe (hurtowe)</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              1. Wybierz zakres wpisów:
            </label>
            <select
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">Wszystkie 365 wpisów</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  Miesiąc: {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              2. Wybierz operację:
            </label>

            <div className="grid grid-cols-1 gap-2.5">
              <button
                onClick={() => handleApply('mark_read')}
                className="w-full text-left min-h-[50px] p-3 rounded-2xl border border-sky-200 bg-sky-50/60 hover:bg-sky-100/70 active:scale-98 text-sky-900 flex items-center space-x-3 transition-all cursor-pointer"
              >
                <BookOpen className="w-5 h-5 text-sky-600 shrink-0" />
                <div>
                  <div className="text-xs font-bold">Zaznacz jako przeczytane</div>
                  <div className="text-[11px] text-sky-700">Ustaw flaga Przeczytane = TAK</div>
                </div>
              </button>

              <button
                onClick={() => handleApply('mark_corrected')}
                className="w-full text-left min-h-[50px] p-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100/70 active:scale-98 text-emerald-900 flex items-center space-x-3 transition-all cursor-pointer"
              >
                <FileCheck2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <div className="text-xs font-bold">Zaznacz jako poprawione</div>
                  <div className="text-[11px] text-emerald-700">Ustaw flaga Poprawione = TAK</div>
                </div>
              </button>

              <button
                onClick={() => handleApply('mark_both')}
                className="w-full text-left min-h-[50px] p-3 rounded-2xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100/70 active:scale-98 text-indigo-900 flex items-center space-x-3 transition-all cursor-pointer"
              >
                <CheckSquare className="w-5 h-5 text-indigo-600 shrink-0" />
                <div>
                  <div className="text-xs font-bold">Zaznacz w 100% (Przeczytane + Poprawione)</div>
                  <div className="text-[11px] text-indigo-700">Oznacz pełne ukończenie</div>
                </div>
              </button>

              <button
                onClick={() => handleApply('unmark_both')}
                className="w-full text-left min-h-[50px] p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-98 text-slate-800 flex items-center space-x-3 transition-all cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500 shrink-0" />
                <div>
                  <div className="text-xs font-bold">Odznacz wszystko w tym zakresie</div>
                  <div className="text-[11px] text-slate-500">Zresetuj stan przeczytania i poprawek</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
