import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ReaderView } from '../components/ReaderView';
import { fetchChapter } from '../services/dataLoader';
import type { ReadingProgressMap } from '../services/storage';
import type {
  AvatarStyle,
  Chapter,
  ChapterSummary,
  Character,
  Novel,
  ReaderTheme,
  StoryBlock,
} from '../types';

interface ReaderPageProps {
  novels: Novel[];
  chaptersByNovel: Record<string, ChapterSummary[]>;
  catalogLoaded: boolean;
  charactersByNovel: Record<string, Character[]>;
  readingProgress: ReadingProgressMap;
  activeChapter: Chapter | null;
  hasOpenModal: boolean;
  onActiveChapterChange: (chapter: Chapter | null) => void;
  onEnsureCharacters: (novelId: string) => void;
  onRecordProgress: (novelId: string, chapterId: string, scrollPercent: number) => void;
  onMarkRead: (novelId: string, chapterId: string) => void;
  fontSize: number;
  lineHeight: number;
  avatarStyle: AvatarStyle;
  canEdit: boolean;
  theme: ReaderTheme;
  onToggleTheme: () => void;
  onOpenAdminModal: () => void;
  isAdminUnlocked: boolean;
  onChapterLoaded: (novel: Novel, chapterId: string) => void;
  onOpenToc: (novel: Novel) => void;
  onOpenRoster: (novel: Novel) => void;
  onOpenSettings: () => void;
  onOpenQuickFix: (block: StoryBlock) => void;
  onOpenCharacterDetail: (character: Character, novel: Novel) => void;
  onOpenLightbox: (url: string, caption?: string) => void;
}

export const ReaderPage: React.FC<ReaderPageProps> = ({
  novels,
  chaptersByNovel,
  catalogLoaded,
  charactersByNovel,
  readingProgress,
  activeChapter,
  hasOpenModal,
  onActiveChapterChange,
  onEnsureCharacters,
  onRecordProgress,
  onMarkRead,
  fontSize,
  lineHeight,
  avatarStyle,
  canEdit,
  theme,
  onToggleTheme,
  onOpenAdminModal,
  isAdminUnlocked,
  onChapterLoaded,
  onOpenToc,
  onOpenRoster,
  onOpenSettings,
  onOpenQuickFix,
  onOpenCharacterDetail,
  onOpenLightbox,
}) => {
  const { novelId, chapterId } = useParams<{ novelId: string; chapterId: string }>();
  const navigate = useNavigate();
  const [readingPercent, setReadingPercent] = useState(0);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const restoredScrollRef = useRef<string>('');
  const lastSavedPercentRef = useRef<number>(-1);
  const saveTimerRef = useRef<number | null>(null);

  const novel = novels.find((n) => n.id === novelId);
  const novelChapters = useMemo(
    () => (novel ? chaptersByNovel[novel.id] || [] : []),
    [novel, chaptersByNovel]
  );
  const chapterIndex = novelChapters.findIndex((c) => c.id === chapterId);
  const requestKey = novel && chapterId ? `${novel.id}/${chapterId}` : '';

  const currentChapter =
    activeChapter && novel && activeChapter.novelId === novel.id && activeChapter.id === chapterId
      ? activeChapter
      : null;

  useEffect(() => {
    if (!novel || !chapterId) return;
    onEnsureCharacters(novel.id);
    let cancelled = false;

    fetchChapter(novel.id, chapterId).then((loaded) => {
      if (cancelled) return;
      if (loaded) {
        onActiveChapterChange(loaded);
        setFailedKey(null);
      } else {
        onActiveChapterChange(null);
        setFailedKey(`${novel.id}/${chapterId}`);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [novel, chapterId, onActiveChapterChange, onEnsureCharacters]);

  // Restore saved scroll position once per chapter load
  useEffect(() => {
    if (!novel || !currentChapter) return;
    const key = `${novel.id}/${currentChapter.id}`;
    if (restoredScrollRef.current === key) return;
    restoredScrollRef.current = key;

    const saved = readingProgress[novel.id];
    if (saved && saved.chapterId === currentChapter.id && saved.scrollPercent > 2) {
      requestAnimationFrame(() => {
        const scrollable =
          document.documentElement.scrollHeight - document.documentElement.clientHeight;
        if (scrollable > 0) {
          const targetY = Math.round((saved.scrollPercent / 100) * scrollable);
          window.scrollTo({ top: targetY, behavior: 'instant' });
        }
      });
    }
  }, [novel, currentChapter, readingProgress]);

  // Track scroll progress, persist per-novel progress (throttled), and mark read near end
  useEffect(() => {
    if (!novel || !currentChapter) return;
    lastSavedPercentRef.current = -1;

    const computePercent = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (windowHeight <= 0) return 100;
      return Math.min(100, Math.max(0, (totalScroll / windowHeight) * 100));
    };

    const handleScroll = () => {
      const percent = computePercent();
      setReadingPercent(percent);

      if (percent >= 90) {
        onMarkRead(novel.id, currentChapter.id);
      }

      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = window.setTimeout(() => {
        const rounded = Math.round(percent);
        if (rounded !== lastSavedPercentRef.current) {
          lastSavedPercentRef.current = rounded;
          onRecordProgress(novel.id, currentChapter.id, rounded);
        }
      }, 300);
    };

    const rafId = requestAnimationFrame(() => {
      setReadingPercent(computePercent());
    });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [novel, currentChapter, onRecordProgress, onMarkRead]);

  useEffect(() => {
    if (novel && currentChapter) {
      document.title = `ตอนที่ ${currentChapter.chapterNumber}: ${currentChapter.title} | ${novel.title} - Yomiori (読織)`;
      onChapterLoaded(novel, currentChapter.id);
    }
  }, [novel, currentChapter, onChapterLoaded]);

  const hasPrev = chapterIndex > 0;
  const hasNext = chapterIndex !== -1 && chapterIndex < novelChapters.length - 1;

  // Keyboard navigation: ArrowLeft / ArrowRight for prev/next chapter
  useEffect(() => {
    if (!novel || !currentChapter || hasOpenModal) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === 'ArrowLeft' && hasPrev) {
        event.preventDefault();
        navigate(`/novel/${novel.id}/read/${novelChapters[chapterIndex - 1].id}`);
      } else if (event.key === 'ArrowRight' && hasNext) {
        event.preventDefault();
        navigate(`/novel/${novel.id}/read/${novelChapters[chapterIndex + 1].id}`);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [novel, currentChapter, hasOpenModal, hasPrev, hasNext, novelChapters, chapterIndex, navigate]);

  if (!novel) {
    return <Navigate to="/" replace />;
  }

  if (failedKey === requestKey) {
    if (catalogLoaded && novelChapters.length > 0 && chapterIndex === -1) {
      return <Navigate to={`/novel/${novel.id}/read/${novelChapters[0].id}`} replace />;
    }
    return (
      <div className="reader-state-screen">
        <p className="reader-state-title">ไม่พบเนื้อหาตอนนี้</p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => navigate(`/novel/${novel.id}`)}
        >
          กลับไปหน้ารายละเอียดนิยาย
        </button>
      </div>
    );
  }

  if (!currentChapter) {
    return (
      <div className="reader-state-screen">กำลังโหลดเนื้อหาตอน...</div>
    );
  }

  const handlePrev = () => {
    if (hasPrev) {
      navigate(`/novel/${novel.id}/read/${novelChapters[chapterIndex - 1].id}`);
    }
  };

  const handleNext = () => {
    if (hasNext) {
      navigate(`/novel/${novel.id}/read/${novelChapters[chapterIndex + 1].id}`);
    }
  };

  const prevChapter = hasPrev ? novelChapters[chapterIndex - 1] : null;
  const nextChapter = hasNext ? novelChapters[chapterIndex + 1] : null;

  return (
    <ReaderView
      currentNovel={novel}
      currentChapter={currentChapter}
      currentNovelChapters={novelChapters}
      characters={charactersByNovel[novel.id] || []}
      fontSize={fontSize}
      lineHeight={lineHeight}
      avatarStyle={avatarStyle}
      canEdit={canEdit}
      hasPrev={hasPrev}
      hasNext={hasNext}
      prevChapter={prevChapter}
      nextChapter={nextChapter}
      onPrevChapter={handlePrev}
      onNextChapter={handleNext}
      onOpenToc={() => onOpenToc(novel)}
      onOpenRoster={() => onOpenRoster(novel)}
      onOpenSettings={onOpenSettings}
      onBackToLibrary={() => navigate(`/novel/${novel.id}`)}
      onBackToShelf={() => navigate('/')}
      theme={theme}
      onToggleTheme={onToggleTheme}
      onOpenAdminModal={onOpenAdminModal}
      isAdminUnlocked={isAdminUnlocked}
      readingProgress={readingPercent}
      onOpenQuickFix={onOpenQuickFix}
      onOpenCharacterDetail={(char) => onOpenCharacterDetail(char, novel)}
      onOpenLightbox={onOpenLightbox}
    />
  );
};
