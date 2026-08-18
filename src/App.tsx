import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { BlogPostItem, FilterStatus, ViewMode } from './types';
import { 
  generateInitial365Posts, 
  groupPostsByMonth, 
  getTodayPostId 
} from './utils/dateUtils';
import { 
  savePostsToIDB, 
  getPostsFromIDB, 
  requestPersistentStorage 
} from './utils/indexedDB';
import { 
  subscribeToTrackerState, 
  saveCloudTrackerState, 
  loadCloudTrackerState 
} from './lib/firebase';
import { Header } from './components/Header';
import { StatsBar } from './components/StatsBar';
import { FilterBar } from './components/FilterBar';
import { Grid365 } from './components/Grid365';
import { MonthsView } from './components/MonthsView';
import { ListView } from './components/ListView';
import { PostModal } from './components/PostModal';
import { BatchActionsModal } from './components/BatchActionsModal';
import { 
  CalendarCheck2, 
  LayoutGrid, 
  CalendarDays, 
  ListFilter, 
  SlidersHorizontal 
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'blog_365_posts_yearless';

export default function App() {
  const [posts, setPosts] = useState<BlogPostItem[]>(() => {
    // Synchronous initial load fallback from localStorage while async cloud/IndexedDB load runs
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 365) {
          return parsed;
        }
      } catch (e) {
        console.error('Błąd wczytywania z localStorage', e);
      }
    }
    return generateInitial365Posts();
  });

  const [syncStatus, setSyncStatus] = useState<'synced' | 'saving' | 'offline' | 'error'>('synced');
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [monthFilter, setMonthFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const [activePost, setActivePost] = useState<BlogPostItem | null>(null);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState<boolean>(false);

  // Track if we are currently saving to avoid cyclical updates
  const isLocalSavingRef = useRef<boolean>(false);

  // 1. Request persistent storage on mount + load from Cloud (Firestore) / Server / IndexedDB
  useEffect(() => {
    requestPersistentStorage();

    // Set up real-time multi-device cloud subscription
    const unsubscribe = subscribeToTrackerState(
      (cloudPosts) => {
        if (!isLocalSavingRef.current && Array.isArray(cloudPosts) && cloudPosts.length >= 365) {
          setPosts(cloudPosts);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cloudPosts));
          savePostsToIDB(cloudPosts);
          setSyncStatus('synced');
        }
      },
      (error) => {
        console.warn('Real-time listener warning (will fallback to local cache):', error);
      }
    );

    // Initial check: if cloud has state, load it; if empty, seed cloud with local/initial
    async function initCloudState() {
      try {
        const cloudData = await loadCloudTrackerState();
        if (cloudData && Array.isArray(cloudData.posts) && cloudData.posts.length >= 365) {
          setPosts(cloudData.posts);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cloudData.posts));
          savePostsToIDB(cloudData.posts);
          setSyncStatus('synced');
          return;
        }

        // Check if we have non-empty local items to seed to cloud
        const localSaved = localStorage.getItem(LOCAL_STORAGE_KEY);
        let itemsToSeed = generateInitial365Posts();
        if (localSaved) {
          try {
            const parsed = JSON.parse(localSaved);
            if (Array.isArray(parsed) && parsed.length >= 365) {
              itemsToSeed = parsed;
            }
          } catch (e) {}
        }
        await saveCloudTrackerState(itemsToSeed);
      } catch (err) {
        console.warn('Initial cloud sync check error:', err);
      }
    }

    initCloudState();

    return () => {
      unsubscribe();
    };
  }, []);

  // 2. Multi-tier Save Handler (Firebase Cloud + Server + IndexedDB + LocalStorage)
  const savePosts = useCallback(async (newPosts: BlogPostItem[]) => {
    setSyncStatus('saving');
    isLocalSavingRef.current = true;

    // 1. Immediately update LocalStorage & IndexedDB for instant local persistence
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newPosts));
      savePostsToIDB(newPosts);
    } catch (e) {
      console.warn('Local storage error', e);
    }

    // 2. Persist to Firebase Cloud Firestore for real-time multi-device sync
    try {
      const cloudSuccess = await saveCloudTrackerState(newPosts);
      if (cloudSuccess) {
        setSyncStatus('synced');
        setLastSavedTime(new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }));
      }
    } catch (e) {
      console.warn('Cloud sync offline or error', e);
    }

    // 3. Persist to Express Server backend file system as redundant backup
    try {
      await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ posts: newPosts }),
      });
    } catch (e) {
      // Offline fallback
    } finally {
      setTimeout(() => {
        isLocalSavingRef.current = false;
      }, 300);
    }
  }, []);

  // 3. State update helpers with auto-save
  const handlePostsChange = (updater: (prev: BlogPostItem[]) => BlogPostItem[]) => {
    setPosts((prev) => {
      const updated = updater(prev);
      savePosts(updated);
      return updated;
    });
  };

  const handleToggleRead = (id: string) => {
    handlePostsChange((prev) =>
      prev.map((p) => (p.id === id ? { ...p, read: !p.read } : p))
    );
  };

  const handleToggleCorrected = (id: string) => {
    handlePostsChange((prev) =>
      prev.map((p) => (p.id === id ? { ...p, corrected: !p.corrected } : p))
    );
  };

  const handleUpdateTitle = (id: string, newTitle: string) => {
    handlePostsChange((prev) =>
      prev.map((p) => (p.id === id ? { ...p, title: newTitle } : p))
    );
  };

  const handleSaveModalPost = (updated: BlogPostItem) => {
    handlePostsChange((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
  };

  const handleResetAll = async () => {
    const initial = generateInitial365Posts();
    setPosts(initial);
    savePosts(initial);
    try {
      await fetch('/api/posts/reset', { method: 'POST' });
    } catch (e) {}
  };

  const handleImportPosts = (imported: BlogPostItem[]) => {
    if (imported && imported.length > 0) {
      setPosts(imported);
      savePosts(imported);
    }
  };

  const handleBatchMonthUpdate = (
    monthKey: string,
    field: 'read' | 'corrected',
    value: boolean
  ) => {
    handlePostsChange((prev) =>
      prev.map((p) => {
        let pKey = p.monthName;
        if (p.dayNumber <= 7 && p.monthName === 'Grudzień') pKey = 'Grudzień (początek)';
        else if (p.dayNumber >= 342 && p.monthName === 'Grudzień') pKey = 'Grudzień (koniec)';

        if (pKey === monthKey || p.monthName === monthKey) {
          return { ...p, [field]: value };
        }
        return p;
      })
    );
  };

  const handleApplyBatchAction = (
    target: 'all' | string,
    action: 'mark_read' | 'unmark_read' | 'mark_corrected' | 'unmark_corrected' | 'mark_both' | 'unmark_both'
  ) => {
    handlePostsChange((prev) =>
      prev.map((p) => {
        let pKey = p.monthName;
        if (p.dayNumber <= 7 && p.monthName === 'Grudzień') pKey = 'Grudzień (początek)';
        else if (p.dayNumber >= 342 && p.monthName === 'Grudzień') pKey = 'Grudzień (koniec)';

        const isMatch = target === 'all' || pKey === target || p.monthName === target;

        if (!isMatch) return p;

        switch (action) {
          case 'mark_read':
            return { ...p, read: true };
          case 'unmark_read':
            return { ...p, read: false };
          case 'mark_corrected':
            return { ...p, corrected: true };
          case 'unmark_corrected':
            return { ...p, corrected: false };
          case 'mark_both':
            return { ...p, read: true, corrected: true };
          case 'unmark_both':
            return { ...p, read: false, corrected: false };
          default:
            return p;
        }
      })
    );
  };

  // Month groups and filters
  const monthGroups = useMemo(() => groupPostsByMonth(posts), [posts]);
  const availableMonths = useMemo(
    () => monthGroups.map((g) => g.monthKey),
    [monthGroups]
  );

  const todayPostId = useMemo(() => getTodayPostId(posts), [posts]);

  const handleJumpToToday = () => {
    if (!todayPostId) return;
    setStatusFilter('all');
    setMonthFilter('ALL');
    setSearchQuery('');

    setTimeout(() => {
      const el = document.getElementById(`post-${todayPostId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  // Stats
  const totalRead = useMemo(() => posts.filter((p) => p.read).length, [posts]);
  const totalCorrected = useMemo(
    () => posts.filter((p) => p.corrected).length,
    [posts]
  );
  const totalBoth = useMemo(
    () => posts.filter((p) => p.read && p.corrected).length,
    [posts]
  );

  // Filtered posts logic
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      // Month Filter
      if (monthFilter !== 'ALL') {
        let pKey = post.monthName;
        if (post.dayNumber <= 7 && post.monthName === 'Grudzień') pKey = 'Grudzień (początek)';
        else if (post.dayNumber >= 342 && post.monthName === 'Grudzień') pKey = 'Grudzień (koniec)';

        if (pKey !== monthFilter && post.monthName !== monthFilter) return false;
      }

      // Status Filter
      if (statusFilter === 'unread' && post.read) return false;
      if (statusFilter === 'read_only' && (!post.read || post.corrected)) return false;
      if (statusFilter === 'corrected' && !post.corrected) return false;
      if (statusFilter === 'pending_correction' && (!post.read || post.corrected)) return false;

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = (post.title || '').toLowerCase().includes(q);
        const matchNotes = (post.notes || '').toLowerCase().includes(q);
        const matchDate = post.dayMonthLabel.toLowerCase().includes(q);
        const matchDayNum = `dzień ${post.dayNumber}`.includes(q) || `#${post.dayNumber}`.includes(q);

        if (!matchTitle && !matchNotes && !matchDate && !matchDayNum) {
          return false;
        }
      }

      return true;
    });
  }, [posts, monthFilter, statusFilter, searchQuery]);

  const activeIndex = useMemo(() => {
    if (!activePost) return -1;
    return posts.findIndex((p) => p.id === activePost.id);
  }, [activePost, posts]);

  return (
    <div className="min-h-screen bg-slate-100/70 font-sans text-slate-900 flex flex-col pb-20 sm:pb-8">
      {/* Header */}
      <Header
        posts={posts}
        onImportPosts={handleImportPosts}
        onResetAll={handleResetAll}
        syncStatus={syncStatus}
        lastSavedTime={lastSavedTime}
      />

      {/* Main Stats Bar */}
      <StatsBar
        total={365}
        readCount={totalRead}
        correctedCount={totalCorrected}
        bothCount={totalBoth}
      />

      {/* Filter and View Bar */}
      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        monthFilter={monthFilter}
        onMonthFilterChange={setMonthFilter}
        availableMonths={availableMonths}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onJumpToToday={handleJumpToToday}
        todayPostExists={!!todayPostId}
        onOpenBatchModal={() => setIsBatchModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {(searchQuery || statusFilter !== 'all' || monthFilter !== 'ALL') && (
          <div className="mb-4 text-xs font-semibold text-slate-600 flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-slate-200 shadow-2xs">
            <span>
              Wyświetlanie <strong className="text-slate-900">{filteredPosts.length}</strong> z 365 wpisów
            </span>
            <button
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setMonthFilter('ALL');
              }}
              className="text-indigo-600 hover:underline cursor-pointer font-bold px-2 py-1 rounded-lg hover:bg-indigo-50"
            >
              Wyszyść filtry
            </button>
          </div>
        )}

        {viewMode === 'grid' && (
          <Grid365
            posts={filteredPosts}
            onToggleRead={handleToggleRead}
            onToggleCorrected={handleToggleCorrected}
            onOpenModal={setActivePost}
            todayPostId={todayPostId}
          />
        )}

        {viewMode === 'months' && (
          <MonthsView
            posts={filteredPosts}
            onToggleRead={handleToggleRead}
            onToggleCorrected={handleToggleCorrected}
            onOpenModal={setActivePost}
            onBatchMonthUpdate={handleBatchMonthUpdate}
            todayPostId={todayPostId}
          />
        )}

        {viewMode === 'list' && (
          <ListView
            posts={filteredPosts}
            onToggleRead={handleToggleRead}
            onToggleCorrected={handleToggleCorrected}
            onOpenModal={setActivePost}
            onUpdateTitle={handleUpdateTitle}
            todayPostId={todayPostId}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 px-4 text-center text-xs text-slate-500">
        <p className="max-w-7xl mx-auto">
          Tracker 365 Wpisów (25 grudnia — 24 grudnia). Dane są automatycznie zabezpieczone i zapisane na serwerze oraz w bazie IndexedDB.
        </p>
      </footer>

      {/* Mobile Bottom Quick Bar (Mobile First Navigation) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2 shadow-lg flex items-center justify-around">
        {todayPostId && (
          <button
            onClick={handleJumpToToday}
            className="flex flex-col items-center justify-center text-indigo-600 active:scale-90 transition-transform p-1 cursor-pointer"
          >
            <CalendarCheck2 className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Dzisiaj</span>
          </button>
        )}

        <button
          onClick={() => setViewMode(viewMode === 'grid' ? 'months' : viewMode === 'months' ? 'list' : 'grid')}
          className="flex flex-col items-center justify-center text-slate-700 active:scale-90 transition-transform p-1 cursor-pointer"
        >
          {viewMode === 'grid' && <LayoutGrid className="w-5 h-5 text-indigo-600" />}
          {viewMode === 'months' && <CalendarDays className="w-5 h-5 text-indigo-600" />}
          {viewMode === 'list' && <ListFilter className="w-5 h-5 text-indigo-600" />}
          <span className="text-[10px] font-semibold mt-0.5">
            {viewMode === 'grid' ? 'Siatka' : viewMode === 'months' ? 'Miesiące' : 'Lista'}
          </span>
        </button>

        <button
          onClick={() => setIsBatchModalOpen(true)}
          className="flex flex-col items-center justify-center text-slate-700 active:scale-90 transition-transform p-1 cursor-pointer"
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">Hurtowo</span>
        </button>
      </div>

      {/* Modal for editing post details */}
      <PostModal
        post={activePost}
        onClose={() => setActivePost(null)}
        onSave={handleSaveModalPost}
        hasPrev={activeIndex > 0}
        hasNext={activeIndex >= 0 && activeIndex < posts.length - 1}
        onNavigatePrev={() => {
          if (activeIndex > 0) setActivePost(posts[activeIndex - 1]);
        }}
        onNavigateNext={() => {
          if (activeIndex >= 0 && activeIndex < posts.length - 1) setActivePost(posts[activeIndex + 1]);
        }}
      />

      {/* Batch Actions Modal */}
      <BatchActionsModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        availableMonths={availableMonths}
        onApplyBatchAction={handleApplyBatchAction}
      />
    </div>
  );
}
