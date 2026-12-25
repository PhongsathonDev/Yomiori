import type { Chapter, ChapterSummary, Character } from '../../types';

export type ChapterLike = Chapter | ChapterSummary;

export function getChapterDialogueCount(ch: ChapterLike): number {
  if ('blocks' in ch) {
    return ch.blocks.filter((b) => b.type === 'dialogue').length;
  }
  return ch.dialogueCount ?? 0;
}

export function getChapterCharCount(ch: ChapterLike): number {
  if ('blocks' in ch) {
    return ch.blocks.reduce((acc, b) => acc + ('text' in b ? b.text.length : 0), 0);
  }
  return ch.charCount ?? 0;
}

const LEGACY_NOVEL_CHARACTER_IDS: Record<string, string[]> = {
  'kyudo-senpai': ['rino', 'toya', 'mei', 'shion', 'urushibara', 'basketball_guy', 'ayamori'],
  'boyish-friend': ['protagonist', 'aya', 'tokita', 'classmate', 'guide'],
  'black-cat-hangout': ['takumi', 'hina', 'mizuki', 'kuro', 'yumi', 'classmate'],
  'makeine-too-many-losing-heroines': [
    'nukumizu', 'yanami', 'komari', 'yakishio', 'shiratama',
    'shikiya', 'asagumo', 'tiara', 'haguhara', 'kaju',
  ],
  'nazeka-natsukareta-rashii': ['nazeka-eita', 'nazeka-yuzu', 'nazeka-mei'],
  'tonari-no-seijo-sama': ['seijo-haruki', 'seijo-seira'],
  'renai-soudan': ['renai-ryoma', 'renai-arisa', 'renai-reo', 'renai-shizuku'],
  'shinpai-kanojo': [
    'shinpai-aoto', 'shinpai-shizuno', 'shinpai-aina', 'shinpai-mikura',
    'shinpai-shirato', 'shinpai-naruse', 'shinpai-katsuma', 'shinpai-koshima',
    'shinpai-honda', 'shinpai-ishikamori', 'shinpai-hoshino', 'shinpai-akane',
  ],
  'kokou-na-kanojo': ['kokou-takumi', 'kokou-kotori', 'kokou-akira'],
  'netori-mahoutsukai-no-bouken': [
    'netori-shinji', 'netori-alvin', 'netori-miris', 'netori-renka',
    'netori-charlotte', 'netori-agane', 'netori-ferry',
  ],
};

export function cleanChapterTitle(title: string): string {
  return String(title || '').replace(/^Ch\.\s*\d+\s*[—–-]\s*/i, '');
}

export function formatChapterNumber(chapterNumber: number): string {
  return String(chapterNumber).padStart(2, '0');
}

/** Fallback character scoping used when callers pass an unfiltered character list (e.g. SSR tests). */
export function filterCharactersForNovel(novelId: string, characters: Character[]): Character[] {
  const allowed = LEGACY_NOVEL_CHARACTER_IDS[novelId];
  if (!allowed) return characters;
  return characters.filter((c) => allowed.includes(c.id));
}
