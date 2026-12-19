import type { BookmarkEntry, QuizAttempt } from '../shared/types.ts';

// Local-First storage keys (non-sensitive student study state & offline cache ONLY)
const KEYS = {
  theme: 'swp_theme_v4',
  onboarded: 'swp_onboarded',
  bookmarks: 'swp_bookmarks',
  recentNotes: 'swp_recent_notes',
  localAttempts: 'swp_quiz_attempts',
  downloads: 'swp_offline_downloads',
  selectedSemester: 'swp_selected_semester',
  streak: 'swp_streak_local',
  lastReadDate: 'swp_last_read_date',
};

export interface OfflineDownload {
  id: string;
  itemType: 'note' | 'pyq';
  title: string;
  subtitle: string;
  semesterId: number;
  content: string;
  sizeLabel: string;
  savedAt: string;
}

export interface RecentNoteEntry {
  id: string;
  title: string;
  subjectId: string;
  semesterId: number;
  viewedAt: string;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota fallback silent
  }
}

export const offlineStore = {
  getTheme(): 'light' | 'dark' {
    try {
      const saved = window.localStorage.getItem(KEYS.theme);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  },
  setTheme(mode: 'light' | 'dark'): void {
    try {
      window.localStorage.setItem(KEYS.theme, mode);
    } catch {
      // ignore
    }
  },
  hasOnboarded(): boolean {
    try {
      return window.localStorage.getItem(KEYS.onboarded) === 'true';
    } catch {
      return false;
    }
  },
  setOnboarded(val: boolean): void {
    try {
      window.localStorage.setItem(KEYS.onboarded, val ? 'true' : 'false');
    } catch {
      // ignore
    }
  },
  getSelectedSemester(): number {
    return readJson<number>(KEYS.selectedSemester, 1);
  },
  setSelectedSemester(id: number): void {
    writeJson(KEYS.selectedSemester, id);
  },
  getBookmarks(): BookmarkEntry[] {
    return readJson<BookmarkEntry[]>(KEYS.bookmarks, []);
  },
  toggleBookmark(entry: Omit<BookmarkEntry, 'savedAt'>): BookmarkEntry[] {
    const current = this.getBookmarks();
    const exists = current.some((b) => b.key === entry.key);
    const next = exists
      ? current.filter((b) => b.key !== entry.key)
      : [{ ...entry, savedAt: new Date().toISOString() }, ...current];
    writeJson(KEYS.bookmarks, next);
    return next;
  },
  getRecentNotes(): RecentNoteEntry[] {
    return readJson<RecentNoteEntry[]>(KEYS.recentNotes, []);
  },
  pushRecentNote(entry: Omit<RecentNoteEntry, 'viewedAt'>): RecentNoteEntry[] {
    const current = this.getRecentNotes().filter((r) => r.id !== entry.id);
    const next = [{ ...entry, viewedAt: new Date().toISOString() }, ...current].slice(0, 8);
    writeJson(KEYS.recentNotes, next);
    return next;
  },
  getDownloads(): OfflineDownload[] {
    return readJson<OfflineDownload[]>(KEYS.downloads, []);
  },
  saveDownload(item: Omit<OfflineDownload, 'savedAt'>): OfflineDownload[] {
    const current = this.getDownloads().filter((d) => d.id !== item.id);
    const next = [{ ...item, savedAt: new Date().toISOString() }, ...current];
    writeJson(KEYS.downloads, next);
    return next;
  },
  removeDownload(id: string): OfflineDownload[] {
    const next = this.getDownloads().filter((d) => d.id !== id);
    writeJson(KEYS.downloads, next);
    return next;
  },
  getLocalAttempts(): QuizAttempt[] {
    return readJson<QuizAttempt[]>(KEYS.localAttempts, []);
  },
  pushLocalAttempt(attempt: QuizAttempt): QuizAttempt[] {
    const next = [attempt, ...this.getLocalAttempts()].slice(0, 40);
    writeJson(KEYS.localAttempts, next);
    return next;
  },
  bumpStreak(): number {
    const today = new Date().toISOString().slice(0, 10);
    const last = readJson<string>(KEYS.lastReadDate, '');
    let streak = readJson<number>(KEYS.streak, 1);
    if (last === today) return streak;
    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    streak = last === yesterday ? streak + 1 : 1;
    writeJson(KEYS.lastReadDate, today);
    writeJson(KEYS.streak, streak);
    return streak;
  },
  getStreak(): number {
    return readJson<number>(KEYS.streak, 1);
  },
};

// Trigger a real local file download (.txt formatted printable study sheet)
export function downloadPrintableSheet(filename: string, content: string): void {
  const safeName = filename.replace(/[^a-z0-9-_]+/gi, '_').slice(0, 60) || 'study_note';
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Build verified WhatsApp link
export function buildWhatsAppLink(number: string, message: string): string {
  const cleanNumber = (number || '918709472235').replace(/\D/g, '');
  const encoded = encodeURIComponent(
    message ||
      'Hello Prince! I am interested in purchasing Study With Prince Premium B.Sc. Nursing Notes. Please share the available plans and details.'
  );
  return `https://wa.me/${cleanNumber}?text=${encoded}`;
}
