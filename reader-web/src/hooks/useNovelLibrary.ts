import { useState, useEffect, useMemo, useCallback } from 'react';
import { allNovels } from '../data/catalog';
import {
  fetchCatalogSummary,
  fetchNovelCharacters,
  fetchNovelIllustrations,
} from '../services/dataLoader';
import {
  getStoredJson,
  setStoredJson,
  loadReadingProgressMap,
  saveNovelProgress,
  loadReadChaptersMap,
  markChapterAsRead,
  STORAGE_KEYS,
  type ReadingProgressMap,
  type ReadChaptersMap,
} from '../services/storage';
import type { ChapterSummary, Character, IllustrationItem, Novel } from '../types';

export function useNovelLibrary() {
  const [novels, setNovels] = useState<Novel[]>(allNovels);
  const [chaptersByNovel, setChaptersByNovel] = useState<Record<string, ChapterSummary[]>>({});
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [charactersByNovel, setCharactersByNovel] = useState<Record<string, Character[]>>({});
  const [illustrationsByNovel, setIllustrationsByNovel] = useState<Record<string, IllustrationItem[]>>({});
  const [readingProgress, setReadingProgress] = useState<ReadingProgressMap>(loadReadingProgressMap);
  const [readChapters, setReadChapters] = useState<ReadChaptersMap>(loadReadChaptersMap);

  useEffect(() => {
    let cancelled = false;
    fetchCatalogSummary()
      .then((summary) => {
        if (cancelled) return;
        const map: Record<string, ChapterSummary[]> = {};
        for (const [nId, entry] of Object.entries(summary)) {
          map[nId] = entry.chapters || [];
        }
        setChaptersByNovel(map);
        setCatalogLoaded(true);
      })
      .catch((err) => {
        console.error('Failed to load catalog summary:', err);
        if (!cancelled) setCatalogLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const allChapterSummaries = useMemo(
    () => Object.values(chaptersByNovel).flat(),
    [chaptersByNovel]
  );

  const ensureCharacters = useCallback((novelId: string) => {
    fetchNovelCharacters(novelId).then((loaded) => {
      setCharactersByNovel((prev) => {
        if (prev[novelId] && prev[novelId].length > 0) return prev;
        const savedOverrides = getStoredJson<Character[]>(STORAGE_KEYS.characterOverrides, []);
        const overrideMap = new Map(savedOverrides.map((c) => [c.id, c]));
        const merged = loaded.map((c) => overrideMap.get(c.id) || c);
        return { ...prev, [novelId]: merged };
      });
    });
  }, []);

  const ensureIllustrations = useCallback((novelId: string) => {
    fetchNovelIllustrations(novelId).then((loaded) => {
      setIllustrationsByNovel((prev) => {
        if (prev[novelId] !== undefined) return prev;
        return { ...prev, [novelId]: loaded };
      });
    });
  }, []);

  const updateNovel = useCallback((updatedNovel: Novel) => {
    setNovels((prev) => prev.map((n) => (n.id === updatedNovel.id ? updatedNovel : n)));
  }, []);

  const updateCharacter = useCallback((novelId: string, updatedChar: Character) => {
    setCharactersByNovel((prev) => {
      const currentList = prev[novelId] || [];
      const idx = currentList.findIndex((c) => c.id === updatedChar.id);
      const nextList =
        idx >= 0
          ? currentList.map((c, i) => (i === idx ? updatedChar : c))
          : [...currentList, updatedChar];
      const nextMap = { ...prev, [novelId]: nextList };
      setStoredJson(STORAGE_KEYS.characterOverrides, Object.values(nextMap).flat());
      return nextMap;
    });
  }, []);

  const recordProgress = useCallback((novelId: string, chapterId: string, scrollPercent: number) => {
    setReadingProgress((prev) => saveNovelProgress(prev, novelId, chapterId, scrollPercent));
  }, []);

  const markRead = useCallback((novelId: string, chapterId: string) => {
    setReadChapters((prev) => markChapterAsRead(prev, novelId, chapterId));
  }, []);

  return {
    novels,
    chaptersByNovel,
    allChapterSummaries,
    catalogLoaded,
    charactersByNovel,
    illustrationsByNovel,
    readingProgress,
    readChapters,
    ensureCharacters,
    ensureIllustrations,
    updateNovel,
    updateCharacter,
    recordProgress,
    markRead,
  };
}
