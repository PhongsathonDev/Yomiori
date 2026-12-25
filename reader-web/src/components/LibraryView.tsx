import React, { useState } from 'react';
import type { Novel, Character, ReaderTheme, IllustrationItem } from '../types';
import { getAssetUrl } from '../utils/assets';
import { Moon, Sun, Coffee, Settings, ChevronRight, Lock, Unlock } from 'lucide-react';
import { BookshelfView } from './library/BookshelfView';
import { NovelDetailView } from './library/NovelDetailView';
import { filterCharactersForNovel, type ChapterLike } from './library/helpers';
import type { LightboxImage } from './ImageLightboxModal';

interface LibraryViewProps {
  novels: Novel[];
  currentNovel: Novel;
  onSelectNovel: (novel: Novel) => void;
  chapters: ChapterLike[];
  characters: Character[];
  novelCharacters?: Character[];
  illustrations?: IllustrationItem[];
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
  const lastReadChapter =
    novelChapters.find((c) => c.id === lastReadChapterId) || firstStoryChapter || chapters[0];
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
    <div className="library-shell">
      <nav className="glass-panel app-navbar">
        <div className="navbar-left">
          <button
            type="button"
            className="navbar-brand"
            onClick={() => setActiveTab('shelf')}
            title="กลับสู่หน้าชั้นวางนิยาย"
          >
            <img src={getAssetUrl('/yomiori-logo.png')} alt="Yomiori Logo" className="navbar-logo" />
            <div>
              <span className="navbar-title">
                Yomiori <span className="navbar-jp">読織</span>
              </span>
              {activeTab === 'shelf' && (
                <span className="navbar-tagline">มิติใหม่แห่งการอ่าน</span>
              )}
            </div>
          </button>

          {activeTab === 'detail' && (
            <div className="navbar-breadcrumb">
              <ChevronRight size={15} style={{ color: 'var(--text-faint)', flexShrink: 0 }} />
              <button
                type="button"
                className="navbar-breadcrumb-link"
                onClick={() => setActiveTab('shelf')}
              >
                ชั้นวางนิยาย
              </button>
              <ChevronRight size={15} style={{ color: 'var(--text-faint)', flexShrink: 0 }} />
              <span className="navbar-breadcrumb-current" title={currentNovel.title}>
                {currentNovel.title}
              </span>
            </div>
          )}
        </div>

        <div className="navbar-right">
          <button type="button" className="icon-btn" onClick={onToggleTheme} title="สลับธีมสี" aria-label="สลับธีมสี">
            {theme === 'dark' && <Moon size={16} color="var(--accent-primary)" />}
            {theme === 'light' && <Sun size={16} color="#b84a39" />}
            {theme === 'sepia' && <Coffee size={16} color="#a16c3b" />}
          </button>

          <button type="button" className="icon-btn" onClick={onOpenSettings} title="ตั้งค่าตัวอักษรและหน้าจอ" aria-label="ตั้งค่าการอ่าน">
            <Settings size={16} />
          </button>

          {import.meta.env.DEV && (
            <button
              type="button"
              className={`btn-admin ${isAdminUnlocked ? 'btn-admin--unlocked' : ''}`}
              onClick={onOpenAdminModal}
              title={isAdminUnlocked ? 'โหมดแก้ไขเปิดอยู่ (คลิกเพื่อจัดการหรือล็อก)' : 'เปิดโหมดแก้ไข (Admin PIN)'}
            >
              {isAdminUnlocked ? <Unlock size={14} color="#4a8c5c" /> : <Lock size={14} />}
              <span>{isAdminUnlocked ? 'โหมดแก้ไขเปิดอยู่' : 'แก้ไข'}</span>
            </button>
          )}
        </div>
      </nav>

      {activeTab === 'shelf' ? (
        <BookshelfView
          novels={novels}
          currentNovel={currentNovel}
          chapters={chapters}
          lastReadNovel={lastReadNovel}
          lastReadChapter={lastReadChapter}
          canEdit={canEdit}
          onSelectNovel={onSelectNovel}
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
