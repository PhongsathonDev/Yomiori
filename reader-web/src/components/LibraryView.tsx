import React, { useState } from 'react';
import type { Novel, Character, ReaderTheme, IllustrationItem } from '../types';
import type { ReadingProgressMap } from '../services/storage';
import { getAssetUrl } from '../utils/assets';
import { Moon, Sun, Coffee, Settings, Lock, Unlock } from 'lucide-react';
import { BookshelfView } from './library/BookshelfView';
import { NovelDetailView } from './library/NovelDetailView';
import { filterCharactersForNovel, type ChapterLike } from './library/helpers';
import type { LightboxImage } from './ImageLightboxModal';

const THEME_LABELS: Record<ReaderTheme, string> = {
  light: 'กระดาษวาชิ',
  dark: 'ซูมิเข้ม',
  sepia: 'ฮิโนกิอุ่น',
};

interface LibraryViewProps {
  novels: Novel[];
  currentNovel: Novel;
  onSelectNovel: (novel: Novel) => void;
  chapters: ChapterLike[];
  characters: Character[];
  novelCharacters?: Character[];
  illustrations?: IllustrationItem[];
  readingProgress?: ReadingProgressMap;
  readChapterIds?: string[];
  lastReadChapterId: string;
  theme: ReaderTheme;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onOpenRoster: () => void;
  onSelectChapter: (chapterId: string, novelId?: string) => void;
  canEdit?: boolean;
  onEditNovel?: (novel: Novel) => void;
  onOpenAdminModal?: () => void;
  isAdminUnlocked?: boolean;
  mode?: 'shelf' | 'detail';
  onNavigateToShelf?: () => void;
  onNavigateToNovel?: (novel: Novel) => void;
  onOpenCharacterDetail?: (character: Character) => void;
  onOpenLightbox?: (image: LightboxImage) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  novels,
  currentNovel,
  onSelectNovel,
  chapters,
  characters,
  novelCharacters: providedNovelCharacters,
  illustrations,
  readingProgress,
  readChapterIds,
  lastReadChapterId,
  theme,
  onToggleTheme,
  onOpenSettings,
  onOpenRoster,
  onSelectChapter,
  canEdit = import.meta.env.DEV,
  onEditNovel,
  onOpenAdminModal,
  isAdminUnlocked = false,
  mode,
  onNavigateToShelf,
  onNavigateToNovel,
  onOpenCharacterDetail,
  onOpenLightbox,
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState<'shelf' | 'detail'>('shelf');
  const activeTab = mode ?? internalActiveTab;

  const setActiveTab = (tab: 'shelf' | 'detail') => {
    if (tab === 'shelf' && onNavigateToShelf) {
      onNavigateToShelf();
    } else if (tab === 'detail' && onNavigateToNovel) {
      onNavigateToNovel(currentNovel);
    } else {
      setInternalActiveTab(tab);
    }
  };

  const novelChapters = chapters.filter((c) => c.novelId === currentNovel.id);
  const novelCharacters =
    providedNovelCharacters ?? filterCharactersForNovel(currentNovel.id, characters);

  const firstStoryChapter = novelChapters.find((c) => c.chapterNumber > 0) || novelChapters[0];
  const savedNovelProgress = readingProgress?.[currentNovel.id];
  const savedChapter = savedNovelProgress
    ? novelChapters.find((c) => c.id === savedNovelProgress.chapterId)
    : undefined;
  const lastReadChapter =
    savedChapter || novelChapters.find((c) => c.id === lastReadChapterId) || firstStoryChapter || chapters[0];
  const lastReadNovel = novels.find((n) => n.id === lastReadChapter?.novelId) || currentNovel;

  const handleOpenNovelDetail = (novel: Novel) => {
    onSelectNovel(novel);
    if (onNavigateToNovel) {
      onNavigateToNovel(novel);
    } else {
      setInternalActiveTab('detail');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={activeTab === 'shelf' ? 'shelf-page' : 'detail-page'}>
      <header className="site-head">
        <div className="wrap head-inner">
          <a
            className="brand"
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('shelf');
            }}
            aria-label="Yomiori 読織 · กลับชั้นวาง"
          >
            <img src={getAssetUrl('/yomiori-logo.png')} alt="" />
            <span className="brand-name">
              Yomiori <span className="brand-jp">読織</span>
            </span>
          </a>

          <div className="head-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              title={`สลับธีมสี (${THEME_LABELS[theme]})`}
              aria-label={`สลับธีมสี ตอนนี้คือ ${THEME_LABELS[theme]}`}
            >
              {theme === 'dark' && <Moon size={18} strokeWidth={1.6} />}
              {theme === 'light' && <Sun size={18} strokeWidth={1.6} />}
              {theme === 'sepia' && <Coffee size={18} strokeWidth={1.6} />}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onOpenSettings}
              title="ตั้งค่าการอ่าน"
              aria-label="ตั้งค่าการอ่าน"
            >
              <Settings size={18} strokeWidth={1.6} />
            </button>

            {import.meta.env.DEV && onOpenAdminModal && (
              <button
                type="button"
                className={`btn-admin ${isAdminUnlocked ? 'btn-admin--unlocked' : ''}`}
                onClick={onOpenAdminModal}
                title={isAdminUnlocked ? 'โหมดแก้ไขเปิดอยู่ (คลิกเพื่อจัดการหรือล็อก)' : 'เปิดโหมดแก้ไข (Admin PIN)'}
              >
                {isAdminUnlocked ? <Unlock size={14} /> : <Lock size={14} />}
                <span>{isAdminUnlocked ? 'แก้ไข: เปิด' : 'แก้ไข'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {activeTab === 'shelf' ? (
        <BookshelfView
          novels={novels}
          chapters={chapters}
          lastReadNovel={lastReadNovel}
          lastReadChapter={lastReadChapter}
          readingProgress={readingProgress}
          canEdit={canEdit}
          onOpenNovelDetail={handleOpenNovelDetail}
          onSelectChapter={onSelectChapter}
          onEditNovel={onEditNovel}
        />
      ) : (
        <NovelDetailView
          currentNovel={currentNovel}
          novelChapters={novelChapters}
          novelCharacters={novelCharacters}
          illustrations={illustrations}
          readingProgress={readingProgress?.[currentNovel.id]}
          readChapterIds={readChapterIds}
          firstStoryChapter={firstStoryChapter}
          lastReadChapter={lastReadChapter}
          lastReadChapterId={lastReadChapterId}
          canEdit={canEdit}
          onBackToShelf={() => setActiveTab('shelf')}
          onSelectChapter={onSelectChapter}
          onOpenRoster={onOpenRoster}
          onOpenCharacterDetail={onOpenCharacterDetail}
          onEditNovel={onEditNovel}
          onOpenLightbox={onOpenLightbox}
        />
      )}
    </div>
  );
};
