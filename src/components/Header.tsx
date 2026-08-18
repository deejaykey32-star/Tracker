import React, { useRef } from 'react';
import { 
  BookOpen, 
  Download, 
  Upload, 
  RotateCcw, 
  ShieldCheck, 
  CloudCheck,
  RefreshCw
} from 'lucide-react';
import { BlogPostItem } from '../types';

interface HeaderProps {
  posts: BlogPostItem[];
  onImportPosts: (imported: BlogPostItem[]) => void;
  onResetAll: () => void;
  syncStatus: 'synced' | 'saving' | 'offline' | 'error';
  lastSavedTime?: string | null;
}

export const Header: React.FC<HeaderProps> = ({
  posts,
  onImportPosts,
  onResetAll,
  syncStatus,
  lastSavedTime,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJSON = () => {
    const dataStr = JSON.stringify({ posts, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blog-365-kopia-zapasowa.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const headers = ['Dzien', 'Data', 'Etykieta', 'Przeczytane', 'Poprawione', 'Tytul', 'Notatki', 'URL'];
    const rows = posts.map((p) => [
      p.dayNumber,
      p.dateStr,
      `"${p.dayMonthLabel}"`,
      p.read ? 'TAK' : 'NIE',
      p.corrected ? 'TAK' : 'NIE',
      `"${(p.title || '').replace(/"/g, '""')}"`,
      `"${(p.notes || '').replace(/"/g, '""')}"`,
      `"${(p.url || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blog-365-raport.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json.posts)) {
          onImportPosts(json.posts);
          alert('Pomyślnie zaimportowano kopię zapasową wpisów!');
        } else if (Array.isArray(json)) {
          onImportPosts(json);
          alert('Pomyślnie zaimportowano kopię zapasową wpisów!');
        } else {
          alert('Nieprawidłowy format pliku JSON.');
        }
      } catch (err) {
        alert('Błąd podczas odczytu pliku JSON.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-indigo-100 shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                  Tracker 365 Wpisów
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  25 gru — 24 gru
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Oznaczaj przeczytane i poprawione wpisy (365 dni)
              </p>
            </div>
          </div>

          {/* Sync Status Badge & Data Backup Controls */}
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 pt-1 sm:pt-0">
            {/* Persistence & Cross-Device Cloud Status Badge */}
            <div className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs">
              {syncStatus === 'saving' ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
                  <span>Zapisywanie w chmurze...</span>
                </>
              ) : syncStatus === 'offline' ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  <span className="font-semibold text-amber-800">Tryb offline (zapis lokalny)</span>
                </>
              ) : (
                <>
                  <CloudCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-semibold">Chmura 365 (Wszystkie urządzenia)</span>
                </>
              )}
            </div>

            {/* Backup / Export Buttons */}
            <div className="flex items-center space-x-1.5">
              <button
                onClick={handleExportJSON}
                title="Pobierz kopię zapasową w pliku JSON"
                className="min-h-[40px] px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 active:bg-slate-100 rounded-xl transition-colors cursor-pointer flex items-center space-x-1"
              >
                <Download className="w-4 h-4 text-slate-500" />
                <span>Kopia JSON</span>
              </button>

              <button
                onClick={handleExportCSV}
                title="Eksportuj do tabeli CSV"
                className="min-h-[40px] px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 active:bg-slate-100 rounded-xl transition-colors cursor-pointer flex items-center space-x-1 hidden sm:flex"
              >
                <Download className="w-4 h-4 text-slate-500" />
                <span>CSV</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                title="Przywróć dane z pliku"
                className="min-h-[40px] px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 active:bg-slate-100 rounded-xl transition-colors cursor-pointer flex items-center space-x-1"
              >
                <Upload className="w-4 h-4 text-slate-500" />
                <span>Import</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                onClick={() => {
                  if (confirm('Czy na pewno chcesz zresetować wszystkie 365 wpisów? Ta operacja wyczyści zaznaczenia.')) {
                    onResetAll();
                  }
                }}
                title="Zresetuj postępy"
                className="min-h-[40px] px-2.5 py-2 text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
