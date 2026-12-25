import initialNovels from './novels.json';
import type { Novel } from '../types';
import { getAssetUrl } from '../utils/assets';

function normalizeNovel(n: Novel): Novel {
  return {
    ...n,
    coverUrl: getAssetUrl(n.coverUrl),
    bannerUrl: n.bannerUrl ? getAssetUrl(n.bannerUrl) : undefined,
  };
}

export const allNovels: Novel[] = (initialNovels as Novel[]).map(normalizeNovel);

export const getNovelById = (id: string): Novel | undefined => {
  return allNovels.find((n) => n.id === id);
};
