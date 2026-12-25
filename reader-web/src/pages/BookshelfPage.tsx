import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LibraryView } from '../components/LibraryView';
import type { ChapterSummary, Character, Novel, ReaderTheme } from '../types';
import type { ReadingProgressMap } from '../services/storage';
import { getMostRecentProgress } from '../services/storage';

interface BookshelfPageProps {
  novels: Novel[];
  currentNovel: Novel;
  chapters: ChapterSummary[];
  characters: Character[];
  readingProgress: ReadingProgressMap;
  fallbackChapterId: string;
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

export const BookshelfPage: React.FC<BookshelfPageProps> = ({
  novels,
  currentNovel,
  chapters,
  characters,
  readingProgress,
  fallbackChapterId,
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

  const recent = getMostRecentProgress(readingProgress);
  const heroNovel = (recent && novels.find((n) => n.id === recent.novelId)) || currentNovel;
  const heroChapterId = recent?.progress.chapterId || fallbackChapterId;

  useEffect(() => {
    document.title = 'Yomiori (読織) - คลังนิยายไลท์โนเวล';
    onSelectNovel(currentNovel);
  }, [currentNovel, onSelectNovel]);

  return (
    <LibraryView
      mode="shelf"
      novels={novels}
      currentNovel={heroNovel}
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
      readingProgress={readingProgress}
      lastReadChapterId={heroChapterId}
      theme={theme}
      onToggleTheme={onToggleTheme}
      onOpenSettings={onOpenSettings}
      onOpenRoster={() => onOpenRoster(currentNovel)}
      onOpenCharacterDetail={(char) => onOpenCharacterDetail(char, currentNovel)}
      onSelectChapter={(chapterId, novelId) => {
        const targetNovelId = novelId || heroNovel.id;
        navigate(`/novel/${targetNovelId}/read/${chapterId}`);
      }}
      canEdit={canEdit}
      onEditNovel={onEditNovel}
      onOpenAdminModal={onOpenAdminModal}
      isAdminUnlocked={isAdminUnlocked}
    />
  );
};
