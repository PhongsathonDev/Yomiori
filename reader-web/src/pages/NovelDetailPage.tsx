import React, { useEffect } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { LibraryView } from '../components/LibraryView';
import type { LightboxImage } from '../components/ImageLightboxModal';
import type { ChapterSummary, Character, IllustrationItem, Novel, ReaderTheme } from '../types';
import type { ReadChaptersMap, ReadingProgressMap } from '../services/storage';

interface NovelDetailPageProps {
  novels: Novel[];
  chapters: ChapterSummary[];
  charactersByNovel: Record<string, Character[]>;
  illustrationsByNovel: Record<string, IllustrationItem[]>;
  readingProgress: ReadingProgressMap;
  readChapters: ReadChaptersMap;
  fallbackChapterId: string;
  theme: ReaderTheme;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onOpenRoster: (novel: Novel) => void;
  onSelectNovel: (novel: Novel) => void;
  onEnsureCharacters: (novelId: string) => void;
  onEnsureIllustrations: (novelId: string) => void;
  canEdit: boolean;
  onEditNovel: (novel: Novel) => void;
  onOpenAdminModal: () => void;
  isAdminUnlocked: boolean;
  onOpenCharacterDetail: (character: Character, novel: Novel) => void;
  onOpenLightbox: (image: LightboxImage) => void;
}

export const NovelDetailPage: React.FC<NovelDetailPageProps> = ({
  novels,
  chapters,
  charactersByNovel,
  illustrationsByNovel,
  readingProgress,
  readChapters,
  fallbackChapterId,
  theme,
  onToggleTheme,
  onOpenSettings,
  onOpenRoster,
  onSelectNovel,
  onEnsureCharacters,
  onEnsureIllustrations,
  canEdit,
  onEditNovel,
  onOpenAdminModal,
  isAdminUnlocked,
  onOpenCharacterDetail,
  onOpenLightbox,
}) => {
  const { novelId } = useParams<{ novelId: string }>();
  const navigate = useNavigate();
  const novel = novels.find((n) => n.id === novelId);

  useEffect(() => {
    if (novel) {
      document.title = `${novel.title} | Yomiori (読織)`;
      onSelectNovel(novel);
      onEnsureCharacters(novel.id);
      onEnsureIllustrations(novel.id);
    }
  }, [novel, onSelectNovel, onEnsureCharacters, onEnsureIllustrations]);

  if (!novel) {
    return <Navigate to="/" replace />;
  }

  const novelCharacters = charactersByNovel[novel.id] || [];
  const novelIllustrations = illustrationsByNovel[novel.id] || [];
  const lastReadChapterId = readingProgress[novel.id]?.chapterId || fallbackChapterId;
  const readChapterIds = readChapters[novel.id] || [];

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
      illustrations={novelIllustrations}
      readingProgress={readingProgress}
      readChapterIds={readChapterIds}
      lastReadChapterId={lastReadChapterId}
      theme={theme}
      onToggleTheme={onToggleTheme}
      onOpenSettings={onOpenSettings}
      onOpenRoster={() => onOpenRoster(novel)}
      onOpenCharacterDetail={(char) => onOpenCharacterDetail(char, novel)}
      onOpenLightbox={onOpenLightbox}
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
