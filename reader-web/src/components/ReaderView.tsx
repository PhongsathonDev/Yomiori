import React from 'react';
import type {
  Novel,
  Chapter,
  ChapterSummary,
  Character,
  StoryBlock,
  ReaderTheme,
  AvatarStyle,
} from '../types';
import { ReaderHeader } from './ReaderHeader';
import { BlockItem } from './BlockItem';
import { ChapterCommentsSection } from './ChapterCommentsSection';
import { ChevronLeft, ChevronRight, Sparkles, ArrowLeft } from 'lucide-react';

export interface ReaderViewProps {
  currentNovel: Novel;
  currentChapter: Chapter;
  currentNovelChapters: Array<Chapter | ChapterSummary>;
  characters: Character[];
  fontSize: number;
  lineHeight: number;
  avatarStyle: AvatarStyle;
  canEdit: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  onPrevChapter: () => void;
  onNextChapter: () => void;
  onOpenToc: () => void;
  onOpenRoster: () => void;
  onOpenSettings: () => void;
  onBackToLibrary: () => void;
  onBackToShelf?: () => void;
  theme: ReaderTheme;
  onToggleTheme: () => void;
  onOpenAdminModal: () => void;
  isAdminUnlocked: boolean;
  readingProgress: number;
  onOpenQuickFix: (block: StoryBlock) => void;
  onOpenCharacterDetail: (character: Character) => void;
  onOpenLightbox?: (url: string, caption?: string) => void;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  currentNovel,
  currentChapter,
  currentNovelChapters,
  characters,
  fontSize,
  lineHeight,
  avatarStyle,
  canEdit,
  hasPrev,
  hasNext,
  onPrevChapter,
  onNextChapter,
  onOpenToc,
  onOpenRoster,
  onOpenSettings,
  onBackToLibrary,
  onBackToShelf,
  theme,
  onToggleTheme,
  onOpenAdminModal,
  isAdminUnlocked,
  readingProgress,
  onOpenQuickFix,
  onOpenCharacterDetail,
  onOpenLightbox,
}) => {
  return (
    <div>
      <div className="reading-progress-track">
        <div className="reading-progress-bar" style={{ width: `${readingProgress}%` }} />
      </div>

      <ReaderHeader
        currentChapter={currentChapter}
        totalChapters={currentNovelChapters.length}
        onPrevChapter={onPrevChapter}
        onNextChapter={onNextChapter}
        hasPrev={hasPrev}
        hasNext={hasNext}
        onOpenToc={onOpenToc}
        onOpenRoster={onOpenRoster}
        onOpenSettings={onOpenSettings}
        onBackToLibrary={onBackToLibrary}
        onBackToShelf={onBackToShelf}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onOpenAdminModal={onOpenAdminModal}
        isAdminUnlocked={isAdminUnlocked}
      />

      <main className="reader-main">
        <div
          className="animate-fade-in"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-card)',
            padding: '2.25rem 2rem',
            marginBottom: '2.75rem',
            textAlign: 'center',
            position: 'relative',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '1rem' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.78rem',
                fontWeight: 600,
                letterSpacing: '0.04em',
                color: 'var(--accent-primary)',
                backgroundColor: 'var(--accent-subtle)',
                border: '1px solid var(--border-subtle)',
                padding: '3px 12px',
                borderRadius: 'var(--radius-xs)',
              }}
            >
              <Sparkles size={12} />
              ตอนที่ {currentChapter.chapterNumber}
            </span>
          </div>

          <h1
            style={{
              fontSize: '1.65rem',
              fontWeight: 700,
              color: 'var(--text-main)',
              lineHeight: 1.45,
              marginBottom: '0.75rem',
              letterSpacing: '-0.01em',
            }}
          >
            {currentChapter.title}
          </h1>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              marginTop: '0.75rem',
            }}
          >
            <div style={{ width: '28px', height: '1px', backgroundColor: 'var(--border-medium)' }} />
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              {currentNovel.title || currentChapter.novelTitle}
            </p>
            <div style={{ width: '28px', height: '1px', backgroundColor: 'var(--border-medium)' }} />
          </div>
        </div>

        <div style={{ fontSize: `${fontSize}px`, lineHeight }}>
          {currentChapter.blocks.map((block) => (
            <BlockItem
              key={block.id}
              block={block}
              novelId={currentNovel.id}
              characters={characters}
              avatarStyle={avatarStyle}
              canEdit={canEdit}
              onOpenQuickFix={onOpenQuickFix}
              onOpenCharacterDetail={onOpenCharacterDetail}
              onOpenLightbox={onOpenLightbox}
            />
          ))}
        </div>

        <ChapterCommentsSection
          key={`${currentNovel.id}-${currentChapter.id}`}
          novelId={currentNovel.id}
          chapterId={currentChapter.id}
        />

        <div
          style={{
            marginTop: '3.5rem',
            paddingTop: '2rem',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <button type="button" className="reader-nav-btn" onClick={onPrevChapter} disabled={!hasPrev}>
            <ChevronLeft size={18} />
            <span>ตอนก่อนหน้า</span>
          </button>

          <button type="button" className="reader-nav-btn" onClick={onBackToLibrary}>
            <ArrowLeft size={16} />
            <span>กลับหน้าเรื่อง</span>
          </button>

          <button
            type="button"
            className="reader-nav-btn reader-nav-btn--primary"
            onClick={onNextChapter}
            disabled={!hasNext}
          >
            <span>ตอนถัดไป</span>
            <ChevronRight size={18} />
          </button>
        </div>
      </main>
    </div>
  );
};
