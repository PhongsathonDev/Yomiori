import type { AvatarStyle, ReaderFontFamily, ReaderTheme } from '../types';

export interface NovelReadingProgress {
  chapterId: string;
  scrollPercent: number;
  updatedAt: number;
}

export type ReadingProgressMap = Record<string, NovelReadingProgress>;
export type ReadChaptersMap = Record<string, string[]>;

const KEYS = {
  theme: 'novel_reader_theme',
  fontFamily: 'novel_reader_font',
  fontSize: 'novel_reader_font_size',
  lineHeight: 'novel_reader_line_height',
  avatarStyle: 'novel_reader_dialogue_style',
  adminUnlocked: 'novel_admin_unlocked',
  legacyCurrentNovel: 'novel_current_id',
  legacyLastChapter: 'novel_last_chapter_id',
  characterOverrides: 'novel_characters',
  readingProgress: 'yomiori_reading_progress_v1',
  readChapters: 'yomiori_read_chapters_v1',
} as const;

export function getStoredString(key: string, fallback = ''): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function setStoredString(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`Failed to save ${key}:`, err);
  }
}

export function getStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setStoredJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to save ${key}:`, err);
  }
}

export function loadTheme(): ReaderTheme {
  const saved = getStoredString(KEYS.theme, 'light');
  return saved === 'dark' || saved === 'sepia' || saved === 'light' ? saved : 'light';
}

export function saveTheme(theme: ReaderTheme): void {
  setStoredString(KEYS.theme, theme);
}

export function loadFontFamily(): ReaderFontFamily {
  const saved = getStoredString(KEYS.fontFamily, 'serif');
  if (saved === 'serif' || saved === 'looped' || saved === 'plex') return saved;
  // Migrate legacy v1 font preferences
  if (saved === 'sarabun') return 'serif';
  if (saved === 'prompt') return 'looped';
  if (saved === 'sans') return 'plex';
  return 'serif';
}

export function saveFontFamily(fontFamily: ReaderFontFamily): void {
  setStoredString(KEYS.fontFamily, fontFamily);
}

export function loadFontSize(): number {
  const n = Number(getStoredString(KEYS.fontSize, '18'));
  return Number.isFinite(n) && n >= 12 && n <= 32 ? n : 18;
}

export function saveFontSize(fontSize: number): void {
  setStoredString(KEYS.fontSize, String(fontSize));
}

export function loadLineHeight(): number {
  const n = Number(getStoredString(KEYS.lineHeight, '1.9'));
  return Number.isFinite(n) && n >= 1.6 && n <= 2.2 ? n : 1.9;
}

export function saveLineHeight(lineHeight: number): void {
  setStoredString(KEYS.lineHeight, String(lineHeight));
}

export function loadAvatarStyle(): AvatarStyle {
  const saved = getStoredString(KEYS.avatarStyle, 'avatar');
  if (saved === 'avatar' || saved === 'badge' || saved === 'plain') return saved;
  // Migrate legacy v1 dialogue styles
  if (saved === 'vn_card' || saved === 'avatar_with_badge' || saved === 'chat_bubble') return 'avatar';
  if (saved === 'washi_paper' || saved === 'badge_only') return 'badge';
  if (saved === 'minimal_quote') return 'plain';
  return 'avatar';
}

export function saveAvatarStyle(style: AvatarStyle): void {
  setStoredString(KEYS.avatarStyle, style);
}

export function loadAdminUnlocked(): boolean {
  return getStoredString(KEYS.adminUnlocked, 'false') === 'true';
}

export function saveAdminUnlocked(unlocked: boolean): void {
  setStoredString(KEYS.adminUnlocked, unlocked ? 'true' : 'false');
}

export function loadLegacyCurrentNovelId(): string {
  return getStoredString(KEYS.legacyCurrentNovel, 'kyudo-senpai');
}

export function saveLegacyCurrentNovelId(novelId: string): void {
  setStoredString(KEYS.legacyCurrentNovel, novelId);
}

export function loadLegacyLastChapterId(): string {
  return getStoredString(KEYS.legacyLastChapter, 'ch-01');
}

export function saveLegacyLastChapterId(chapterId: string): void {
  setStoredString(KEYS.legacyLastChapter, chapterId);
}

export function loadReadingProgressMap(): ReadingProgressMap {
  const map = getStoredJson<ReadingProgressMap>(KEYS.readingProgress, {});
  if (Object.keys(map).length > 0) return map;

  // One-time migration from legacy single-chapter keys
  const legacyNovelId = getStoredString(KEYS.legacyCurrentNovel);
  const legacyChapterId = getStoredString(KEYS.legacyLastChapter);
  if (legacyNovelId && legacyChapterId) {
    const migrated: ReadingProgressMap = {
      [legacyNovelId]: {
        chapterId: legacyChapterId,
        scrollPercent: 0,
        updatedAt: Date.now(),
      },
    };
    setStoredJson(KEYS.readingProgress, migrated);
    return migrated;
  }
  return {};
}

export function saveNovelProgress(
  map: ReadingProgressMap,
  novelId: string,
  chapterId: string,
  scrollPercent: number
): ReadingProgressMap {
  const clamped = Math.min(100, Math.max(0, Math.round(scrollPercent)));
  const next: ReadingProgressMap = {
    ...map,
    [novelId]: {
      chapterId,
      scrollPercent: clamped,
      updatedAt: Date.now(),
    },
  };
  setStoredJson(KEYS.readingProgress, next);
  saveLegacyCurrentNovelId(novelId);
  saveLegacyLastChapterId(chapterId);
  return next;
}

export function getMostRecentProgress(
  map: ReadingProgressMap
): { novelId: string; progress: NovelReadingProgress } | null {
  let latest: { novelId: string; progress: NovelReadingProgress } | null = null;
  for (const [novelId, progress] of Object.entries(map)) {
    if (!latest || progress.updatedAt > latest.progress.updatedAt) {
      latest = { novelId, progress };
    }
  }
  return latest;
}

export function loadReadChaptersMap(): ReadChaptersMap {
  return getStoredJson<ReadChaptersMap>(KEYS.readChapters, {});
}

export function markChapterAsRead(
  map: ReadChaptersMap,
  novelId: string,
  chapterId: string
): ReadChaptersMap {
  const existing = map[novelId] || [];
  if (existing.includes(chapterId)) return map;
  const next: ReadChaptersMap = {
    ...map,
    [novelId]: [...existing, chapterId],
  };
  setStoredJson(KEYS.readChapters, next);
  return next;
}

export { KEYS as STORAGE_KEYS };
