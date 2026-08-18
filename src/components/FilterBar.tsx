import React from 'react';
import { 
  Search, 
  LayoutGrid, 
  ListFilter, 
  CalendarDays, 
  Filter, 
  CalendarCheck2, 
  XCircle,
  SlidersHorizontal
} from 'lucide-react';
import { FilterStatus, ViewMode } from '../types';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: FilterStatus;
  onStatusFilterChange: (status: FilterStatus) => void;
  monthFilter: string;
  onMonthFilterChange: (monthKey: string) => void;
  availableMonths: string[];
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onJumpToToday: () => void;
  todayPostExists: boolean;
  onOpenBatchModal: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  monthFilter,
  onMonthFilterChange,
  availableMonths,
  viewMode,
  onViewModeChange,
  onJumpToToday,
  todayPostExists,
  onOpenBatchModal,
}) => {
  return (
    <div className="bg-slate-50 border-b border-slate-200 py-3 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col gap-3">
        {/* Search, View Modes, Jump to Today */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Szukaj po dacie (np. 15 maja), dniu (#45) lub tytule..."
              className="w-full min-h-[44px] pl-10 pr-9 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Action Row: Jump to Today, Batch Modal, View Mode Switcher */}
          <div className="flex items-center space-x-2 justify-between sm:justify-end">
            {todayPostExists && (
              <button
                onClick={onJumpToToday}
                className="min-h-[44px] inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 active:scale-95 rounded-xl transition-all cursor-pointer shadow-2xs"
              >
                <CalendarCheck2 className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="whitespace-nowrap">Dzisiaj</span>
              </button>
            )}

            <button
              onClick={onOpenBatchModal}
              className="min-h-[44px] inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 active:scale-95 rounded-xl transition-all cursor-pointer shadow-2xs"
            >
              <SlidersHorizontal className="w-4 h-4 text-slate-500 shrink-0" />
              <span className="whitespace-nowrap">Hurtowo</span>
            </button>

            {/* View Modes Switcher */}
            <div className="inline-flex rounded-xl bg-slate-200/80 p-1 text-slate-600 min-h-[44px] items-center">
              <button
                onClick={() => onViewModeChange('grid')}
                className={`min-h-[36px] inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Siatka 365"
              >
                <LayoutGrid className="w-4 h-4" />
                <span className="hidden md:inline">Siatka</span>
              </button>

              <button
                onClick={() => onViewModeChange('months')}
                className={`min-h-[36px] inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'months'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Miesiące"
              >
                <CalendarDays className="w-4 h-4" />
                <span className="hidden md:inline">Miesiące</span>
              </button>

              <button
                onClick={() => onViewModeChange('list')}
                className={`min-h-[36px] inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Lista"
              >
                <ListFilter className="w-4 h-4" />
                <span className="hidden md:inline">Lista</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Pills & Month Selector */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 pt-1">
          {/* Scrollable Filter Pills on Mobile */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <button
              onClick={() => onStatusFilterChange('all')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                statusFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Wszystkie (365)
            </button>

            <button
              onClick={() => onStatusFilterChange('unread')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                statusFilter === 'unread'
                  ? 'bg-slate-700 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Nieprzeczytane
            </button>

            <button
              onClick={() => onStatusFilterChange('read_only')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                statusFilter === 'read_only'
                  ? 'bg-sky-600 text-white'
                  : 'bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100'
              }`}
            >
              Przeczytane
            </button>

            <button
              onClick={() => onStatusFilterChange('pending_correction')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                statusFilter === 'pending_correction'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              Do poprawki
            </button>

            <button
              onClick={() => onStatusFilterChange('corrected')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                statusFilter === 'corrected'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              Poprawione
            </button>
          </div>

          {/* Month Selector Dropdown */}
          <div className="flex items-center space-x-2 shrink-0">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={monthFilter}
              onChange={(e) => onMonthFilterChange(e.target.value)}
              className="w-full sm:w-auto min-h-[38px] bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 cursor-pointer shadow-2xs"
            >
              <option value="ALL">Wszystkie miesiące</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
