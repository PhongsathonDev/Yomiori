import type { CatalogSummary, Chapter, Character, CommentItem, IllustrationItem } from '../types';
import { getAssetUrl } from '../utils/assets';

const CHAPTER_OVERRIDE_PREFIX = 'yomiori_chapter_override_';

let catalogSummaryPromise: Promise<CatalogSummary> | null = null;
const charactersCache = new Map<string, Promise<Character[]>>();
const chapterCache = new Map<string, Chapter>();
const commentsCache = new Map<string, Promise<Record<string, { chapterId?: string; comments?: CommentItem[] }>>>();
const illustrationsCache = new Map<string, Promise<IllustrationItem[]>>();

function normalizeCharacter(c: Character): Character {
  return {
    ...c,
    avatarUrl: c.avatarUrl ? getAssetUrl(c.avatarUrl) : undefined,
  };
}

function chapterOverrideKey(novelId: string, chapterId: string): string {
  return `${CHAPTER_OVERRIDE_PREFIX}${novelId}_${chapterId}`;
}

function readChapterOverride(novelId: string, chapterId: string): Chapter | null {
  try {
    const raw = localStorage.getItem(chapterOverrideKey(novelId, chapterId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Chapter;
    if (parsed && parsed.novelId === novelId && parsed.id === chapterId && Array.isArray(parsed.blocks)) {
      return parsed;
    }
  } catch {
    // Ignore malformed local overrides
  }
  return null;
}

export function fetchCatalogSummary(): Promise<CatalogSummary> {
  if (!catalogSummaryPromise) {
    catalogSummaryPromise = fetch(getAssetUrl('data/catalog-summary.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CatalogSummary>;
      })
      .catch((err) => {
        catalogSummaryPromise = null;
        throw err;
      });
  }
  return catalogSummaryPromise;
}

export function fetchNovelCharacters(novelId: string): Promise<Character[]> {
  if (!novelId) return Promise.resolve([]);
  const cached = charactersCache.get(novelId);
  if (cached) return cached;

  const promise = fetch(getAssetUrl(`data/novels/${novelId}/characters.json`))
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<Character[]>;
    })
    .then((list) => list.map(normalizeCharacter))
    .catch(() => {
      charactersCache.delete(novelId);
      return [];
    });

  charactersCache.set(novelId, promise);
  return promise;
}

export async function fetchChapter(novelId: string, chapterId: string): Promise<Chapter | null> {
  const key = `${novelId}/${chapterId}`;
  const inMemory = chapterCache.get(key);
  if (inMemory) return inMemory;

  const override = readChapterOverride(novelId, chapterId);
  if (override) {
    chapterCache.set(key, override);
    return override;
  }

  try {
    const res = await fetch(getAssetUrl(`data/novels/${novelId}/chapters/${chapterId}.json`));
    if (!res.ok) return null;
    const chapter = (await res.json()) as Chapter;
    chapterCache.set(key, chapter);
    return chapter;
  } catch {
    return null;
  }
}

export function saveChapterOverride(chapter: Chapter): void {
  const key = `${chapter.novelId}/${chapter.id}`;
  chapterCache.set(key, chapter);
  try {
    localStorage.setItem(chapterOverrideKey(chapter.novelId, chapter.id), JSON.stringify(chapter));
  } catch (err) {
    console.warn('Failed to persist chapter override:', err);
  }
}

export function fetchNovelComments(
  novelId: string
): Promise<Record<string, { chapterId?: string; comments?: CommentItem[] }>> {
  if (!novelId) return Promise.resolve({});
  const cached = commentsCache.get(novelId);
  if (cached) return cached;

  const promise = fetch(getAssetUrl(`data/novels/${novelId}/comments.json`))
    .then((res) => {
      if (!res.ok) return {};
      return res.json() as Promise<Record<string, { chapterId?: string; comments?: CommentItem[] }>>;
    })
    .catch(() => ({}));

  commentsCache.set(novelId, promise);
  return promise;
}

export function fetchNovelIllustrations(novelId: string): Promise<IllustrationItem[]> {
  if (!novelId) return Promise.resolve([]);
  const cached = illustrationsCache.get(novelId);
  if (cached) return cached;

  const promise = fetch(getAssetUrl(`data/novels/${novelId}/illustrations.json`))
    .then((res) => {
      if (!res.ok) return [];
      return res.json() as Promise<IllustrationItem[]>;
    })
    .then((list) => (Array.isArray(list) ? list : []))
    .catch(() => []);

  illustrationsCache.set(novelId, promise);
  return promise;
}
