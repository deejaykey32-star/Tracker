export interface BlogPostItem {
  id: string; // e.g., "day-1", "day-2" ... "day-365"
  dayNumber: number; // 1 to 365
  dateStr: string; // e.g. "12-25" (MM-DD)
  dayMonthLabel: string; // e.g. "25 grudnia"
  monthName: string; // e.g. "Grudzień"
  monthIndex: number; // 0 to 11 sequence in cycle (0 = Grudzień, 1 = Styczeń, ..., 11 = Listopad)
  read: boolean;
  corrected: boolean;
  title?: string;
  notes?: string;
  url?: string;
}

export type FilterStatus = 'all' | 'unread' | 'read_only' | 'corrected' | 'pending_correction';

export type ViewMode = 'grid' | 'list' | 'months';

export interface MonthGroup {
  monthKey: string; // e.g. "Grudzień", "Styczeń", "Luty"
  monthName: string; // e.g. "Grudzień"
  items: BlogPostItem[];
  readCount: number;
  correctedCount: number;
  total: number;
}
