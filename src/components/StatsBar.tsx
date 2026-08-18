import React from 'react';
import { 
  BookOpenCheck, 
  FileCheck, 
  CheckCheck, 
  Clock, 
  TrendingUp
} from 'lucide-react';

interface StatsBarProps {
  total: number; // 365
  readCount: number;
  correctedCount: number;
  bothCount: number;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  total = 365,
  readCount,
  correctedCount,
  bothCount,
}) => {
  const readPct = Math.round((readCount / total) * 100);
  const correctedPct = Math.round((correctedCount / total) * 100);
  const bothPct = Math.round((bothCount / total) * 100);
  const pendingCorrection = Math.max(0, readCount - correctedCount);
  const remainingRead = Math.max(0, total - readCount);

  return (
    <div className="bg-white border-b border-slate-200 py-3.5 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Main Stat Cards Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mb-3.5">
          {/* Card 1: Przeczytane */}
          <div className="bg-sky-50/70 border border-sky-100 rounded-2xl p-3 sm:p-3.5 flex items-center space-x-2.5 sm:space-x-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <BookOpenCheck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between">
                <span className="text-[10px] sm:text-xs font-bold text-sky-800 uppercase tracking-wider">
                  Przeczytane
                </span>
                <span className="text-[10px] sm:text-xs font-extrabold text-sky-600">{readPct}%</span>
              </div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                {readCount} <span className="text-xs font-normal text-slate-500">/ {total}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Poprawione */}
          <div className="bg-emerald-50/70 border border-emerald-100 rounded-2xl p-3 sm:p-3.5 flex items-center space-x-2.5 sm:space-x-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FileCheck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between">
                <span className="text-[10px] sm:text-xs font-bold text-emerald-800 uppercase tracking-wider">
                  Poprawione
                </span>
                <span className="text-[10px] sm:text-xs font-extrabold text-emerald-600">{correctedPct}%</span>
              </div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                {correctedCount} <span className="text-xs font-normal text-slate-500">/ {total}</span>
              </div>
            </div>
          </div>

          {/* Card 3: Całkowicie Gotowe (Both) */}
          <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-3 sm:p-3.5 flex items-center space-x-2.5 sm:space-x-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <CheckCheck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between">
                <span className="text-[10px] sm:text-xs font-bold text-indigo-800 uppercase tracking-wider">
                  Gotowe 100%
                </span>
                <span className="text-[10px] sm:text-xs font-extrabold text-indigo-600">{bothPct}%</span>
              </div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                {bothCount} <span className="text-xs font-normal text-slate-500">/ {total}</span>
              </div>
            </div>
          </div>

          {/* Card 4: Pozostało */}
          <div className="bg-amber-50/70 border border-amber-100 rounded-2xl p-3 sm:p-3.5 flex items-center space-x-2.5 sm:space-x-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] sm:text-xs font-bold text-amber-800 uppercase tracking-wider">
                Pozostało
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5 flex items-baseline gap-1">
                <span>{remainingRead} do czyszczenia</span>
              </div>
              <div className="text-[10px] sm:text-xs text-amber-800 font-medium mt-0.5 truncate">
                {pendingCorrection > 0 ? `${pendingCorrection} do poprawki` : 'Brak zaległości'}
              </div>
            </div>
          </div>
        </div>

        {/* Combined Progress Bars */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
            <span className="flex items-center space-x-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
              <span>Postęp cyklu 365 dni (25.12 — 24.12)</span>
            </span>
            <span className="space-x-2 sm:space-x-3 text-[11px] sm:text-xs">
              <span className="inline-flex items-center">
                <span className="w-2 h-2 rounded-full bg-sky-500 mr-1"></span>
                Przeczytane: {readCount}
              </span>
              <span className="inline-flex items-center">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1"></span>
                Poprawione: {correctedCount}
              </span>
            </span>
          </div>

          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex relative shadow-inner">
            {/* Read layer */}
            <div
              className="h-full bg-sky-400 transition-all duration-300"
              style={{ width: `${readPct}%` }}
              title={`Przeczytane: ${readCount} (${readPct}%)`}
            />
            {/* Corrected layer highlight over read */}
            <div
              className="h-full bg-emerald-500 absolute left-0 top-0 bottom-0 opacity-80 transition-all duration-300"
              style={{ width: `${correctedPct}%` }}
              title={`Poprawione: ${correctedCount} (${correctedPct}%)`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
