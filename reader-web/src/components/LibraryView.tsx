import React, { useState } from 'react';
import type { Novel, Character, ReaderTheme } from '../types';
import { getAssetUrl } from '../utils/assets';
import { Moon, Sun, Coffee, Settings, ChevronRight, Lock, Unlock } from 'lucide-react';
import { BookshelfView } from './library/BookshelfView';
import { NovelDetailView } from './library/NovelDetailView';
import { filterCharactersForNovel, type ChapterLike } from './library/helpers';

interface LibraryViewProps {
  novels: Novel[];
  currentNovel: Novel;
  onSelectNovel: (novel: Novel) => void;
  chapters: ChapterLike[];
  characters: Character[];
  novelCharacters?: Character[];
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
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  novels,
  currentNovel,
  onSelectNovel,
  chapters,
  characters,
  novelCharacters: providedNovelCharacters,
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
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-app)',
        color: 'var(--text-main)',
        paddingBottom: '5rem',
      }}
    >
      {/* Top Navbar */}
      <nav
        className="glass-panel"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 90,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.85rem 2rem',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0 }}>
          <div
            onClick={() => setActiveTab('shelf')}
            title="กลับสู่หน้าชั้นวางนิยาย"
            style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', cursor: 'pointer', flexShrink: 0 }}
          >
            <img
              src={getAssetUrl('/yomiori-logo.png')}
              alt="Yomiori Logo"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-sm)',
                objectFit: 'contain',
                backgroundColor: '#ffffff',
                border: '1px solid var(--border-medium)',
                boxShadow: 'var(--shadow-card)',
                padding: '2px',
              }}
            />
            <div>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
                Yomiori <span style={{ color: 'var(--accent-primary)', fontSize: '0.95rem', fontWeight: 600 }}>読織</span>
              </span>
              {activeTab === 'shelf' && (
                <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)', marginLeft: '8px', padding: '2px 7px', borderRadius: '4px', backgroundColor: 'var(--border-subtle)' }}>
                  มิติใหม่แห่งการอ่าน
                </span>
              )}
            </div>
          </div>

          {activeTab === 'detail' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
              <ChevronRight size={15} style={{ color: 'var(--text-faint)', flexShrink: 0 }} />
              <button
                onClick={() => setActiveTab('shelf')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0,
                  transition: 'color var(--transition-fast)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
              >
                ชั้นวางนิยาย
              </button>
              <ChevronRight size={15} style={{ color: 'var(--text-faint)', flexShrink: 0 }} />
              <span
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: 'var(--text-main)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
                title={currentNovel.title}
              >
                {currentNovel.title}
              </span>
            </div>
          )}
        </div>

        {/* Right Tools */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={onToggleTheme}
            title="สลับธีมสี"
            style={{
              padding: '8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-main)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {theme === 'dark' && <Moon size={16} color="var(--accent-primary)" />}
            {theme === 'light' && <Sun size={16} color="#b84a39" />}
            {theme === 'sepia' && <Coffee size={16} color="#a16c3b" />}
          </button>

          <button
            onClick={onOpenSettings}
            title="ตั้งค่าตัวอักษรและหน้าจอ"
            style={{
              padding: '8px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-main)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Settings size={16} />
          </button>

          {import.meta.env.DEV && (
            <button
              onClick={onOpenAdminModal}
              title={isAdminUnlocked ? 'โหมดแก้ไขเปิดอยู่ (คลิกเพื่อจัดการหรือล็อก)' : 'เปิดโหมดแก้ไข (Admin PIN)'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '0.45rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: isAdminUnlocked ? 'rgba(74, 140, 92, 0.12)' : 'var(--bg-surface)',
                border: `1px solid ${isAdminUnlocked ? '#4a8c5c' : 'var(--border-subtle)'}`,
                color: isAdminUnlocked ? '#4a8c5c' : 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: '0.82rem',
                fontWeight: 600,
                transition: 'all var(--transition-fast)',
              }}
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
          firstStoryChapter={firstStoryChapter}
          lastReadChapter={lastReadChapter}
          lastReadChapterId={lastReadChapterId}
          canEdit={canEdit}
          onBackToShelf={() => setActiveTab('shelf')}
          onSelectChapter={onSelectChapter}
          onOpenRoster={onOpenRoster}
          onOpenCharacterDetail={onOpenCharacterDetail}
          onEditNovel={onEditNovel}
        />
      )}
    </div>
  );
};
