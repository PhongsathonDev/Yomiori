import React from 'react';
import type { StoryBlock, Character, AvatarStyle } from '../types';
import { SceneBreakView } from './blocks/SceneBreakView';
import { NarrationBlockView } from './blocks/NarrationBlockView';
import { IllustrationBlockView } from './blocks/IllustrationBlockView';
import { DialogueBlockView } from './blocks/DialogueBlockView';

interface BlockItemProps {
  block: StoryBlock;
  novelId: string;
  characters: Character[];
  avatarStyle: AvatarStyle;
  canEdit?: boolean;
  onOpenQuickFix: (block: StoryBlock) => void;
  onOpenCharacterDetail?: (character: Character) => void;
  onOpenLightbox?: (url: string, caption?: string) => void;
}

export const BlockItem: React.FC<BlockItemProps> = ({
  block,
  novelId,
  characters,
  avatarStyle,
  canEdit = import.meta.env.DEV,
  onOpenQuickFix,
  onOpenCharacterDetail,
  onOpenLightbox,
}) => {
  if (block.type === 'scene_break') {
    return <SceneBreakView block={block} />;
  }
  if (block.type === 'narration') {
    return <NarrationBlockView block={block} canEdit={canEdit} onOpenQuickFix={onOpenQuickFix} />;
  }
  if (block.type === 'illustration') {
    return <IllustrationBlockView block={block} novelId={novelId} onOpenLightbox={onOpenLightbox} />;
  }
  return (
    <DialogueBlockView
      block={block}
      characters={characters}
      avatarStyle={avatarStyle}
      canEdit={canEdit}
      onOpenQuickFix={onOpenQuickFix}
      onOpenCharacterDetail={onOpenCharacterDetail}
    />
  );
};
