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
import { cleanChapterTitle, formatChapterNumber } from './library/helpers';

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
  prevChapter?: Chapter | ChapterSummary | null;
  nextChapter?: Chapter | ChapterSummary | null;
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
  avatarStyle,
  canEdit,
  hasPrev,
  hasNext,
  prevChapter,
  nextChapter,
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
  const japaneseNo =
    currentChapter.chapterNumber === 0 ? '序' : `第${currentChapter.chapterNumber}話`;
  const roundedPercent = Math.max(0, Math.min(100, Math.round(readingProgress)));

  return (
    <div className="reader-page">
      <div
        className="reading-progress"
        role="progressbar"
        aria-label="ความคืบหน้าการอ่าน"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={roundedPercent}
      >
        <span style={{ width: `${readingProgress}%` }} />
      </div>

      <ReaderHeader
        currentChapter={currentChapter}
        totalChapters={currentNovelChapters.length}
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

      <main id="main" className="reading animate-fade-in">
        <header className="opener">
          <div className="opener-no">
            <span className="jp" aria-hidden="true">
              {japaneseNo}
            </span>
            <span className="th">ตอนที่ {currentChapter.chapterNumber}</span>
          </div>
          <h1>{cleanChapterTitle(currentChapter.title)}</h1>
          <p className="opener-novel">{currentNovel.title || currentChapter.novelTitle}</p>
        </header>

        <article className="prose" data-novel={currentNovel.id} data-chapter={currentChapter.id}>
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
        </article>

        <section className="chapter-end" aria-label="ท้ายตอน">
          <p className="end-label">จบตอนที่ {currentChapter.chapterNumber}</p>

          {hasNext ? (
            <button
              type="button"
              className="next-chapter"
              style={{
                width: '100%',
                background: 'transparent',
                border: 0,
                borderBottom: '1px solid var(--line-soft)',
                textAlign: 'left',
                cursor: 'pointer',
              }}
              onClick={onNextChapter}
            >
              <span className="next-copy">
                <span className="next-kicker" style={{ display: 'block' }}>
                  ตอนถัดไป
                </span>
                <span className="next-title" style={{ display: 'block' }}>
                  {nextChapter ? cleanChapterTitle(nextChapter.title) : 'อ่านตอนถัดไป'}
                </span>
              </span>
              <span className="next-no">
                {nextChapter ? formatChapterNumber(nextChapter.chapterNumber) : '→'}
              </span>
            </button>
          ) : (
            <div className="next-chapter">
              <span className="next-copy">
                <span className="next-kicker" style={{ display: 'block' }}>
                  จบเล่มที่พร้อมอ่าน
                </span>
                <span className="next-title" style={{ display: 'block' }}>
                  ยังไม่มีตอนถัดไปในระบบ
                </span>
              </span>
            </div>
          )}

          <div className="reader-links">
            {hasPrev ? (
              <a
                href="#prev"
                onClick={(e) => {
                  e.preventDefault();
                  onPrevChapter();
                }}
              >
                ← ตอนก่อนหน้า{prevChapter ? `: ${cleanChapterTitle(prevChapter.title)}` : ''}
              </a>
            ) : (
              <span />
            )}
            <a
              href="#toc"
              onClick={(e) => {
                e.preventDefault();
                onBackToLibrary();
              }}
            >
              กลับสารบัญเรื่อง
            </a>
          </div>
        </section>

        <ChapterCommentsSection
          key={`${currentNovel.id}-${currentChapter.id}`}
          novelId={currentNovel.id}
          chapterId={currentChapter.id}
        />
      </main>
    </div>
  );
};
