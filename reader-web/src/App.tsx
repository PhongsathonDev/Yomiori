import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import type {
  Character,
  Chapter,
  Novel,
  StoryBlock,
  DialogueBlock,
  NarrationBlock,
} from './types';
import { useReaderPreferences } from './hooks/useReaderPreferences';
import { useNovelLibrary } from './hooks/useNovelLibrary';
import {
  loadAdminUnlocked,
  saveAdminUnlocked,
  loadLegacyCurrentNovelId,
  saveLegacyCurrentNovelId,
  loadLegacyLastChapterId,
  saveLegacyLastChapterId,
} from './services/storage';
import { saveChapterOverride } from './services/dataLoader';
import { saveChapterBlock } from './services/localApi';
import { BookshelfPage } from './pages/BookshelfPage';
import { NovelDetailPage } from './pages/NovelDetailPage';
import { ReaderPage } from './pages/ReaderPage';
import { CharacterRosterModal } from './components/CharacterRosterModal';
import { TableOfContentsModal } from './components/TableOfContentsModal';
import { SettingsModal } from './components/SettingsModal';
import { ImageLightboxModal, type LightboxImage } from './components/ImageLightboxModal';

// Lazy-load secondary and dev-only editor modals
const QuickFixModal = React.lazy(() =>
  import('./components/QuickFixModal').then((m) => ({ default: m.QuickFixModal }))
);
const EditNovelModal = React.lazy(() =>
  import('./components/EditNovelModal').then((m) => ({ default: m.EditNovelModal }))
);
const CharacterDetailModal = React.lazy(() =>
  import('./components/CharacterDetailModal').then((m) => ({ default: m.CharacterDetailModal }))
);
const AdminAuthModal = React.lazy(() =>
  import('./components/AdminAuthModal').then((m) => ({ default: m.AdminAuthModal }))
);

export function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const prefs = useReaderPreferences();
  const library = useNovelLibrary();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  const [currentNovelId, setCurrentNovelId] = useState<string>(loadLegacyCurrentNovelId);
  const [currentChapterId, setCurrentChapterId] = useState<string>(loadLegacyLastChapterId);
  const [activeChapter, setActiveChapter] = useState<Chapter | null>(null);

  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(loadAdminUnlocked);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [editingNovel, setEditingNovel] = useState<Novel | null>(null);
  const [editingBlock, setEditingBlock] = useState<StoryBlock | null>(null);
  const [selectedCharacterForDetail, setSelectedCharacterForDetail] = useState<Character | null>(null);
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [isRosterOpen, setIsRosterOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const canEdit = import.meta.env.DEV;
  const currentNovel = library.novels.find((n) => n.id === currentNovelId) || library.novels[0];
  const [activeNovelForModals, setActiveNovelForModals] = useState<Novel>(currentNovel);

  useEffect(() => {
    saveLegacyCurrentNovelId(currentNovelId);
  }, [currentNovelId]);

  useEffect(() => {
    saveLegacyLastChapterId(currentChapterId);
  }, [currentChapterId]);

  const handleUnlockAdmin = () => {
    setIsAdminUnlocked(true);
    saveAdminUnlocked(true);
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
    saveAdminUnlocked(false);
  };

  const handleCharacterUpdated = (updatedChar: Character) => {
    setSelectedCharacterForDetail(updatedChar);
    library.updateCharacter(activeNovelForModals.id, updatedChar);
  };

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

  const rosterCharacters = library.charactersByNovel[activeNovelForModals.id] || [];
  const activeTocChapters = library.chaptersByNovel[activeNovelForModals.id] || [];
  const activeReadChapterIds = library.readChapters[activeNovelForModals.id] || [];
  const hasOpenModal =
    isTocOpen ||
    isRosterOpen ||
    isSettingsOpen ||
    isAdminModalOpen ||
    !!editingNovel ||
    !!editingBlock ||
    !!selectedCharacterForDetail ||
    !!lightboxImage;

  return (
    <div className="app-shell">
      <Routes>
        <Route
          path="/"
          element={
            <BookshelfPage
              novels={library.novels}
              currentNovel={currentNovel}
              chapters={library.allChapterSummaries}
              characters={library.charactersByNovel[currentNovel.id] || []}
              readingProgress={library.readingProgress}
              fallbackChapterId={currentChapterId}
              theme={prefs.theme}
              onToggleTheme={prefs.toggleTheme}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onOpenRoster={(novel) => {
                setActiveNovelForModals(novel);
                library.ensureCharacters(novel.id);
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
              novels={library.novels}
              chapters={library.allChapterSummaries}
              charactersByNovel={library.charactersByNovel}
              illustrationsByNovel={library.illustrationsByNovel}
              readingProgress={library.readingProgress}
              readChapters={library.readChapters}
              fallbackChapterId={currentChapterId}
              theme={prefs.theme}
              onToggleTheme={prefs.toggleTheme}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onOpenRoster={(novel) => {
                setActiveNovelForModals(novel);
                library.ensureCharacters(novel.id);
                setIsRosterOpen(true);
              }}
              onSelectNovel={handleSelectNovel}
              onEnsureCharacters={library.ensureCharacters}
              onEnsureIllustrations={library.ensureIllustrations}
              canEdit={canEdit}
              onEditNovel={(novel) => setEditingNovel(novel)}
              onOpenAdminModal={() => setIsAdminModalOpen(true)}
              isAdminUnlocked={isAdminUnlocked}
              onOpenCharacterDetail={(char, novel) => {
                setActiveNovelForModals(novel);
                setSelectedCharacterForDetail(char);
              }}
              onOpenLightbox={(image) => setLightboxImage(image)}
            />
          }
        />
        <Route
          path="/novel/:novelId/read/:chapterId"
          element={
            <ReaderPage
              novels={library.novels}
              chaptersByNovel={library.chaptersByNovel}
              catalogLoaded={library.catalogLoaded}
              charactersByNovel={library.charactersByNovel}
              readingProgress={library.readingProgress}
              activeChapter={activeChapter}
              hasOpenModal={hasOpenModal}
              onActiveChapterChange={setActiveChapter}
              onEnsureCharacters={library.ensureCharacters}
              onRecordProgress={library.recordProgress}
              onMarkRead={library.markRead}
              fontSize={prefs.fontSize}
              lineHeight={prefs.lineHeight}
              avatarStyle={prefs.avatarStyle}
              canEdit={canEdit}
              theme={prefs.theme}
              onToggleTheme={prefs.toggleTheme}
              onOpenAdminModal={() => setIsAdminModalOpen(true)}
              isAdminUnlocked={isAdminUnlocked}
              onChapterLoaded={handleChapterLoaded}
              onOpenToc={(novel) => {
                setActiveNovelForModals(novel);
                setIsTocOpen(true);
              }}
              onOpenRoster={(novel) => {
                setActiveNovelForModals(novel);
                library.ensureCharacters(novel.id);
                setIsRosterOpen(true);
              }}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onOpenQuickFix={(b) => setEditingBlock(b)}
              onOpenCharacterDetail={(char, novel) => {
                setActiveNovelForModals(novel);
                setSelectedCharacterForDetail(char);
              }}
              onOpenLightbox={(url, caption) => setLightboxImage({ url, caption })}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <CharacterRosterModal
        characters={rosterCharacters}
        novelTitle={activeNovelForModals.title}
        isOpen={isRosterOpen}
        onClose={() => setIsRosterOpen(false)}
        onSelectCharacter={(char) => setSelectedCharacterForDetail(char)}
      />

      <TableOfContentsModal
        chapters={activeTocChapters}
        novelTitle={activeNovelForModals.title}
        currentChapterId={currentChapterId}
        readChapterIds={activeReadChapterIds}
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
        theme={prefs.theme}
        setTheme={prefs.setTheme}
        fontFamily={prefs.fontFamily}
        setFontFamily={prefs.setFontFamily}
        fontSize={prefs.fontSize}
        setFontSize={prefs.setFontSize}
        lineHeight={prefs.lineHeight}
        setLineHeight={prefs.setLineHeight}
        avatarStyle={prefs.avatarStyle}
        setAvatarStyle={prefs.setAvatarStyle}
      />

      <ImageLightboxModal
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />

      <Suspense fallback={null}>
        {editingBlock && (
          <QuickFixModal
            block={editingBlock}
            characters={rosterCharacters}
            onClose={() => setEditingBlock(null)}
            onUpdateSpeaker={handleUpdateSpeaker}
            onConvertToNarration={handleConvertToNarration}
            onSaveBlock={handleSaveBlock}
          />
        )}

        {editingNovel && (
          <EditNovelModal
            isOpen={!!editingNovel}
            onClose={() => setEditingNovel(null)}
            novel={editingNovel}
            onSaved={library.updateNovel}
          />
        )}

        {selectedCharacterForDetail && (
          <CharacterDetailModal
            isOpen={!!selectedCharacterForDetail}
            onClose={() => setSelectedCharacterForDetail(null)}
            character={selectedCharacterForDetail}
            novelId={activeNovelForModals.id}
            onCharacterUpdated={handleCharacterUpdated}
          />
        )}

        {isAdminModalOpen && (
          <AdminAuthModal
            isOpen={isAdminModalOpen}
            onClose={() => setIsAdminModalOpen(false)}
            isUnlocked={isAdminUnlocked}
            onUnlock={handleUnlockAdmin}
            onLock={handleLockAdmin}
          />
        )}
      </Suspense>
    </div>
  );
}

export default App;
