import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Routes, Route, Navigate, useNavigate, useParams, useLocation } from 'react-router-dom';
import { allNovels } from './data/catalog';
import {
  fetchCatalogSummary,
  fetchNovelCharacters,
  fetchChapter,
  saveChapterOverride,
} from './services/dataLoader';
import type {
  Character,
  Chapter,
  ChapterSummary,
  Novel,
  StoryBlock,
  ReaderTheme,
  ReaderFontFamily,
  AvatarStyle,
  DialogueBlock,
  NarrationBlock,
} from './types';
import { QuickFixModal } from './components/QuickFixModal';
import { CharacterRosterModal } from './components/CharacterRosterModal';
import { TableOfContentsModal } from './components/TableOfContentsModal';
import { SettingsModal } from './components/SettingsModal';
import { CharacterDetailModal } from './components/CharacterDetailModal';
import { LibraryView } from './components/LibraryView';
import { ReaderView } from './components/ReaderView';
import { EditNovelModal } from './components/EditNovelModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { saveChapterBlock } from './services/localApi';

// Component 1: Bookshelf Page (Home - /)
interface BookshelfPageProps {
  novels: Novel[];
  currentNovel: Novel;
  chapters: ChapterSummary[];
  characters: Character[];
  currentChapterId: string;
  theme: ReaderTheme;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onOpenRoster: (novel: Novel) => void;
  onSelectNovel: (novel: Novel) => void;
  canEdit: boolean;
  onEditNovel: (novel: Novel) => void;
  onOpenAdminModal: () => void;
  isAdminUnlocked: boolean;
  onOpenCharacterDetail: (character: Character, novel: Novel) => void;
}

const BookshelfPage: React.FC<BookshelfPageProps> = ({
  novels,
  currentNovel,
  chapters,
  characters,
  currentChapterId,
  theme,
  onToggleTheme,
  onOpenSettings,
  onOpenRoster,
  onSelectNovel,
  canEdit,
  onEditNovel,
  onOpenAdminModal,
  isAdminUnlocked,
  onOpenCharacterDetail,
}) => {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Yomiori (読織) - คลังนิยายไลท์โนเวล';
    onSelectNovel(currentNovel);
  }, [currentNovel, onSelectNovel]);

  return (
    <LibraryView
      mode="shelf"
      novels={novels}
      currentNovel={currentNovel}
      onSelectNovel={(novel) => {
        onSelectNovel(novel);
        navigate(`/novel/${novel.id}`);
      }}
      onNavigateToShelf={() => navigate('/')}
      onNavigateToNovel={(novel) => {
        onSelectNovel(novel);
        navigate(`/novel/${novel.id}`);
      }}
      chapters={chapters}
      characters={characters}
      novelCharacters={characters}
      lastReadChapterId={currentChapterId}
      theme={theme}
      onToggleTheme={onToggleTheme}
      onOpenSettings={onOpenSettings}
      onOpenRoster={() => onOpenRoster(currentNovel)}
      onOpenCharacterDetail={(char) => onOpenCharacterDetail(char, currentNovel)}
      onSelectChapter={(chapterId, novelId) => {
        const targetNovelId = novelId || currentNovel.id;
        navigate(`/novel/${targetNovelId}/read/${chapterId}`);
      }}
      canEdit={canEdit}
      onEditNovel={onEditNovel}
      onOpenAdminModal={onOpenAdminModal}
      isAdminUnlocked={isAdminUnlocked}
    />
  );
};

// Component 2: Novel Detail Page (/novel/:novelId)
interface NovelDetailPageProps {
  novels: Novel[];
  chapters: ChapterSummary[];
  charactersByNovel: Record<string, Character[]>;
  currentChapterId: string;
  theme: ReaderTheme;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onOpenRoster: (novel: Novel) => void;
  onSelectNovel: (novel: Novel) => void;
  onEnsureCharacters: (novelId: string) => void;
  canEdit: boolean;
  onEditNovel: (novel: Novel) => void;
  onOpenAdminModal: () => void;
  isAdminUnlocked: boolean;
  onOpenCharacterDetail: (character: Character, novel: Novel) => void;
}

const NovelDetailPage: React.FC<NovelDetailPageProps> = ({
  novels,
  chapters,
  charactersByNovel,
  currentChapterId,
  theme,
  onToggleTheme,
  onOpenSettings,
  onOpenRoster,
  onSelectNovel,
  onEnsureCharacters,
  canEdit,
  onEditNovel,
  onOpenAdminModal,
  isAdminUnlocked,
  onOpenCharacterDetail,
}) => {
  const { novelId } = useParams<{ novelId: string }>();
  const navigate = useNavigate();
  const novel = novels.find((n) => n.id === novelId);

  useEffect(() => {
    if (novel) {
      document.title = `${novel.title} | Yomiori (読織)`;
      onSelectNovel(novel);
      onEnsureCharacters(novel.id);
    }
  }, [novel, onSelectNovel, onEnsureCharacters]);

  if (!novel) {
    return <Navigate to="/" replace />;
  }

  const novelCharacters = charactersByNovel[novel.id] || [];

  return (
    <LibraryView
      mode="detail"
      novels={novels}
      currentNovel={novel}
      onSelectNovel={(n) => {
        onSelectNovel(n);
        navigate(`/novel/${n.id}`);
      }}
      onNavigateToShelf={() => navigate('/')}
      onNavigateToNovel={(n) => {
        onSelectNovel(n);
        navigate(`/novel/${n.id}`);
      }}
      chapters={chapters}
      characters={novelCharacters}
      novelCharacters={novelCharacters}
      lastReadChapterId={currentChapterId}
      theme={theme}
      onToggleTheme={onToggleTheme}
      onOpenSettings={onOpenSettings}
      onOpenRoster={() => onOpenRoster(novel)}
      onOpenCharacterDetail={(char) => onOpenCharacterDetail(char, novel)}
      onSelectChapter={(chapterId, nId) => {
        const targetNovelId = nId || novel.id;
        navigate(`/novel/${targetNovelId}/read/${chapterId}`);
      }}
      canEdit={canEdit}
      onEditNovel={onEditNovel}
      onOpenAdminModal={onOpenAdminModal}
      isAdminUnlocked={isAdminUnlocked}
    />
  );
};

// Component 3: Chapter Reader Page (/novel/:novelId/read/:chapterId)
interface ReaderPageProps {
  novels: Novel[];
  chaptersByNovel: Record<string, ChapterSummary[]>;
  catalogLoaded: boolean;
  charactersByNovel: Record<string, Character[]>;
  activeChapter: Chapter | null;
  onActiveChapterChange: (chapter: Chapter | null) => void;
  onEnsureCharacters: (novelId: string) => void;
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
}

const ReaderPage: React.FC<ReaderPageProps> = ({
  novels,
  chaptersByNovel,
  catalogLoaded,
  charactersByNovel,
  activeChapter,
  onActiveChapterChange,
  onEnsureCharacters,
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
}) => {
  const { novelId, chapterId } = useParams<{ novelId: string; chapterId: string }>();
  const navigate = useNavigate();
  const [readingProgress, setReadingProgress] = useState(0);
  const [failedKey, setFailedKey] = useState<string | null>(null);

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

  // Track scroll progress for this chapter
  useEffect(() => {
    if (!currentChapter) return;

    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (windowHeight > 0) {
        const scrollPercent = (totalScroll / windowHeight) * 100;
        setReadingProgress(Math.min(100, Math.max(0, scrollPercent)));
      } else {
        setReadingProgress(0);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentChapter]);

  useEffect(() => {
    if (novel && currentChapter) {
      document.title = `ตอนที่ ${currentChapter.chapterNumber}: ${currentChapter.title} | ${novel.title} - Yomiori (読織)`;
      onChapterLoaded(novel, currentChapter.id);
    }
  }, [novel, currentChapter, onChapterLoaded]);

  if (!novel) {
    return <Navigate to="/" replace />;
  }

  if (failedKey === requestKey) {
    if (catalogLoaded && novelChapters.length > 0 && chapterIndex === -1) {
      return <Navigate to={`/novel/${novel.id}/read/${novelChapters[0].id}`} replace />;
    }
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
          padding: '2rem',
          textAlign: 'center',
          color: 'var(--text-muted)',
        }}
      >
        <p style={{ fontSize: '1rem', color: 'var(--text-main)' }}>ไม่พบเนื้อหาตอนนี้</p>
        <button
          onClick={() => navigate(`/novel/${novel.id}`)}
          style={{
            padding: '0.6rem 1.25rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--accent-primary)',
            color: '#fff',
            border: 'none',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          กลับไปหน้ารายละเอียดนิยาย
        </button>
      </div>
    );
  }

  if (!currentChapter) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-muted)',
          fontSize: '0.95rem',
        }}
      >
        กำลังโหลดเนื้อหาตอน...
      </div>
    );
  }

  const hasPrev = chapterIndex > 0;
  const hasNext = chapterIndex !== -1 && chapterIndex < novelChapters.length - 1;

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
      readingProgress={readingProgress}
      onOpenQuickFix={onOpenQuickFix}
      onOpenCharacterDetail={(char) => onOpenCharacterDetail(char, novel)}
    />
  );
};

export function App() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  // Theme & Reading Preferences
  const [theme, setTheme] = useState<ReaderTheme>(() => {
    return (localStorage.getItem('novel_reader_theme') as ReaderTheme) || 'light';
  });
  const [fontFamily, setFontFamily] = useState<ReaderFontFamily>(() => {
    return (localStorage.getItem('novel_reader_font') as ReaderFontFamily) || 'prompt';
  });
  const [fontSize, setFontSize] = useState<number>(() => {
    return Number(localStorage.getItem('novel_reader_font_size')) || 18;
  });
  const [lineHeight, setLineHeight] = useState<number>(() => {
    return Number(localStorage.getItem('novel_reader_line_height')) || 1.85;
  });
  const [avatarStyle, setAvatarStyleState] = useState<AvatarStyle>(() => {
    const saved = localStorage.getItem('novel_reader_dialogue_style');
    if (saved === 'avatar_with_badge') return 'vn_card';
    if (saved === 'badge_only') return 'washi_paper';
    return (saved as AvatarStyle) || 'vn_card';
  });

  const setAvatarStyle = (style: AvatarStyle) => {
    setAvatarStyleState(style);
    localStorage.setItem('novel_reader_dialogue_style', style);
  };

  // Novel Data State (lightweight catalog + lazy-fetched chapters/characters)
  const [novels, setNovels] = useState<Novel[]>(allNovels);
  const [editingNovel, setEditingNovel] = useState<Novel | null>(null);
  const [chaptersByNovel, setChaptersByNovel] = useState<Record<string, ChapterSummary[]>>({});
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [charactersByNovel, setCharactersByNovel] = useState<Record<string, Character[]>>({});
  const [activeChapter, setActiveChapter] = useState<Chapter | null>(null);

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
        let savedOverrides: Character[] = [];
        try {
          const raw = localStorage.getItem('novel_characters');
          if (raw) savedOverrides = JSON.parse(raw) as Character[];
        } catch {
          savedOverrides = [];
        }
        const overrideMap = new Map(savedOverrides.map((c) => [c.id, c]));
        const merged = loaded.map((c) => overrideMap.get(c.id) || c);
        return { ...prev, [novelId]: merged };
      });
    });
  }, []);

  // Admin Auth State
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    return localStorage.getItem('novel_admin_unlocked') === 'true';
  });
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const canEdit = import.meta.env.DEV;

  const handleUnlockAdmin = () => {
    setIsAdminUnlocked(true);
    localStorage.setItem('novel_admin_unlocked', 'true');
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
    localStorage.setItem('novel_admin_unlocked', 'false');
  };

  const handleNovelSaved = (updatedNovel: Novel) => {
    setNovels((prev) => prev.map((n) => (n.id === updatedNovel.id ? updatedNovel : n)));
  };

  const [currentNovelId, setCurrentNovelId] = useState<string>(() => {
    return localStorage.getItem('novel_current_id') || 'kyudo-senpai';
  });
  const currentNovel = novels.find((n) => n.id === currentNovelId) || novels[0];

  const [selectedCharacterForDetail, setSelectedCharacterForDetail] = useState<Character | null>(null);

  const [currentChapterId, setCurrentChapterId] = useState<string>(() => {
    return localStorage.getItem('novel_last_chapter_id') || 'ch-01';
  });

  // Modal States
  const [editingBlock, setEditingBlock] = useState<StoryBlock | null>(null);
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [isRosterOpen, setIsRosterOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeNovelForModals, setActiveNovelForModals] = useState<Novel>(currentNovel);

  const rosterCharacters = charactersByNovel[activeNovelForModals.id] || [];

  const handleCharacterUpdated = (updatedChar: Character) => {
    setSelectedCharacterForDetail(updatedChar);
    const novelId = activeNovelForModals.id;

    setCharactersByNovel((prev) => {
      const currentList = prev[novelId] || [];
      const idx = currentList.findIndex((c) => c.id === updatedChar.id);
      const nextList =
        idx >= 0
          ? currentList.map((c, i) => (i === idx ? updatedChar : c))
          : [...currentList, updatedChar];
      const nextMap = { ...prev, [novelId]: nextList };
      try {
        localStorage.setItem('novel_characters', JSON.stringify(Object.values(nextMap).flat()));
      } catch (err) {
        console.warn('Failed to save character override:', err);
      }
      return nextMap;
    });
  };

  // Sync Preferences to localStorage
  useEffect(() => {
    localStorage.setItem('novel_current_id', currentNovelId);
  }, [currentNovelId]);

  useEffect(() => {
    localStorage.setItem('novel_reader_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('novel_reader_font', fontFamily);
  }, [fontFamily]);

  useEffect(() => {
    localStorage.setItem('novel_reader_font_size', String(fontSize));
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem('novel_reader_line_height', String(lineHeight));
  }, [lineHeight]);

  useEffect(() => {
    localStorage.setItem('novel_last_chapter_id', currentChapterId);
  }, [currentChapterId]);

  const handleToggleTheme = () => {
    setTheme((prev) => {
      if (prev === 'dark') return 'light';
      if (prev === 'light') return 'sepia';
      return 'dark';
    });
  };

  // Quick Fix Handlers (persist only the edited chapter)
  const updateActiveChapterBlock = (
    blockId: string,
    updater: (block: StoryBlock) => StoryBlock
  ): { novelId: string; chapterId: string } => {
    const targetNovelId = activeChapter?.novelId ?? activeNovelForModals.id;
    const targetChapterId = activeChapter?.id ?? currentChapterId;

    if (activeChapter && activeChapter.blocks.some((b) => b.id === blockId)) {
      const updatedChapter: Chapter = {
        ...activeChapter,
        blocks: activeChapter.blocks.map((b) => (b.id === blockId ? updater(b) : b)),
      };
      saveChapterOverride(updatedChapter);
      setActiveChapter(updatedChapter);
    }

    return { novelId: targetNovelId, chapterId: targetChapterId };
  };

  const handleUpdateSpeaker = (blockId: string, speakerId: string, speakerName: string) => {
    const { novelId, chapterId } = updateActiveChapterBlock(blockId, (b) => ({
      ...b,
      type: 'dialogue',
      speakerId,
      speakerName,
    }) as DialogueBlock);

    if (import.meta.env.DEV) {
      saveChapterBlock(novelId, chapterId, blockId, { speakerId, speakerName });
    }
  };

  const handleConvertToNarration = (blockId: string) => {
    const existing = activeChapter?.blocks.find((b) => b.id === blockId);
    const rawText = existing && 'text' in existing ? existing.text : '';
    const narrationText = rawText.replace(/^[“"']|[”"']$/g, '').trim();

    const { novelId, chapterId } = updateActiveChapterBlock(blockId, (b) => ({
      id: b.id,
      type: 'narration',
      text: narrationText,
    }) as NarrationBlock);

    if (import.meta.env.DEV) {
      saveChapterBlock(novelId, chapterId, blockId, { text: narrationText });
    }
  };

  const handleSaveBlock = (
    blockId: string,
    newText: string,
    speakerId?: string,
    speakerName?: string
  ) => {
    const { novelId, chapterId } = updateActiveChapterBlock(blockId, (b) => {
      if (b.type === 'dialogue') {
        return {
          ...b,
          text: newText,
          speakerId: speakerId || b.speakerId,
          speakerName: speakerName || b.speakerName,
        } as DialogueBlock;
      }
      return { ...b, text: newText } as NarrationBlock;
    });

    if (import.meta.env.DEV) {
      saveChapterBlock(novelId, chapterId, blockId, { text: newText, speakerId, speakerName });
    }
  };

  const handleChapterLoaded = useCallback((novel: Novel, chapterId: string) => {
    setCurrentNovelId(novel.id);
    setCurrentChapterId(chapterId);
    setActiveNovelForModals(novel);
  }, []);

  const handleSelectNovel = useCallback((novel: Novel) => {
    setCurrentNovelId(novel.id);
    setActiveNovelForModals(novel);
  }, []);

  const activeTocChapters = chaptersByNovel[activeNovelForModals.id] || [];

  return (
    <div
      className={`theme-${theme} font-${fontFamily}`}
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-app)',
        color: 'var(--text-main)',
        transition: 'background-color var(--transition-normal)',
      }}
    >
      <Routes>
        <Route
          path="/"
          element={
            <BookshelfPage
              novels={novels}
              currentNovel={currentNovel}
              chapters={allChapterSummaries}
              characters={charactersByNovel[currentNovel.id] || []}
              currentChapterId={currentChapterId}
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onOpenRoster={(novel) => {
                setActiveNovelForModals(novel);
                ensureCharacters(novel.id);
                setIsRosterOpen(true);
              }}
              onSelectNovel={handleSelectNovel}
              canEdit={canEdit}
              onEditNovel={(novel) => setEditingNovel(novel)}
              onOpenAdminModal={() => setIsAdminModalOpen(true)}
              isAdminUnlocked={isAdminUnlocked}
              onOpenCharacterDetail={(char, novel) => {
                setActiveNovelForModals(novel);
                setSelectedCharacterForDetail(char);
              }}
            />
          }
        />
        <Route
          path="/novel/:novelId"
          element={
            <NovelDetailPage
              novels={novels}
              chapters={allChapterSummaries}
              charactersByNovel={charactersByNovel}
              currentChapterId={currentChapterId}
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onOpenRoster={(novel) => {
                setActiveNovelForModals(novel);
                ensureCharacters(novel.id);
                setIsRosterOpen(true);
              }}
              onSelectNovel={handleSelectNovel}
              onEnsureCharacters={ensureCharacters}
              canEdit={canEdit}
              onEditNovel={(novel) => setEditingNovel(novel)}
              onOpenAdminModal={() => setIsAdminModalOpen(true)}
              isAdminUnlocked={isAdminUnlocked}
              onOpenCharacterDetail={(char, novel) => {
                setActiveNovelForModals(novel);
                setSelectedCharacterForDetail(char);
              }}
            />
          }
        />
        <Route
          path="/novel/:novelId/read/:chapterId"
          element={
            <ReaderPage
              novels={novels}
              chaptersByNovel={chaptersByNovel}
              catalogLoaded={catalogLoaded}
              charactersByNovel={charactersByNovel}
              activeChapter={activeChapter}
              onActiveChapterChange={setActiveChapter}
              onEnsureCharacters={ensureCharacters}
              fontSize={fontSize}
              lineHeight={lineHeight}
              avatarStyle={avatarStyle}
              canEdit={canEdit}
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onOpenAdminModal={() => setIsAdminModalOpen(true)}
              isAdminUnlocked={isAdminUnlocked}
              onChapterLoaded={handleChapterLoaded}
              onOpenToc={(novel) => {
                setActiveNovelForModals(novel);
                setIsTocOpen(true);
              }}
              onOpenRoster={(novel) => {
                setActiveNovelForModals(novel);
                ensureCharacters(novel.id);
                setIsRosterOpen(true);
              }}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onOpenQuickFix={(b) => setEditingBlock(b)}
              onOpenCharacterDetail={(char, novel) => {
                setActiveNovelForModals(novel);
                setSelectedCharacterForDetail(char);
              }}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Shared Modals & Popovers */}
      <QuickFixModal
        block={editingBlock}
        characters={rosterCharacters}
        onClose={() => setEditingBlock(null)}
        onUpdateSpeaker={handleUpdateSpeaker}
        onConvertToNarration={handleConvertToNarration}
        onSaveBlock={handleSaveBlock}
      />

      <CharacterRosterModal
        characters={rosterCharacters}
        novelTitle={activeNovelForModals.title}
        isOpen={isRosterOpen}
        onClose={() => setIsRosterOpen(false)}
        onSelectCharacter={(char) => {
          setSelectedCharacterForDetail(char);
        }}
      />

      <TableOfContentsModal
        chapters={activeTocChapters}
        currentChapterId={currentChapterId}
        isOpen={isTocOpen}
        onClose={() => setIsTocOpen(false)}
        onSelectChapter={(id) => {
          setCurrentChapterId(id);
          navigate(`/novel/${activeNovelForModals.id}/read/${id}`);
          setIsTocOpen(false);
        }}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        theme={theme}
        setTheme={setTheme}
        fontFamily={fontFamily}
        setFontFamily={setFontFamily}
        fontSize={fontSize}
        setFontSize={setFontSize}
        lineHeight={lineHeight}
        setLineHeight={setLineHeight}
        avatarStyle={avatarStyle}
        setAvatarStyle={setAvatarStyle}
      />

      <EditNovelModal
        isOpen={!!editingNovel}
        onClose={() => setEditingNovel(null)}
        novel={editingNovel}
        onSaved={handleNovelSaved}
      />

      <CharacterDetailModal
        isOpen={!!selectedCharacterForDetail}
        onClose={() => setSelectedCharacterForDetail(null)}
        character={selectedCharacterForDetail}
        novelId={activeNovelForModals.id}
        onCharacterUpdated={handleCharacterUpdated}
      />

      <AdminAuthModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        isUnlocked={isAdminUnlocked}
        onUnlock={handleUnlockAdmin}
        onLock={handleLockAdmin}
      />
    </div>
  );
}

export default App;
