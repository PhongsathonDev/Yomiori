import React from 'react';
import type { IllustrationBlock } from '../../types';
import { getAssetUrl } from '../../utils/assets';

interface IllustrationBlockViewProps {
  block: IllustrationBlock;
  novelId: string;
  onOpenLightbox?: (url: string, caption?: string) => void;
}

export const IllustrationBlockView: React.FC<IllustrationBlockViewProps> = ({
  block,
  novelId,
  onOpenLightbox,
}) => {
  const cleanSrc = block.src.replace(/^(\/)?(illustrations\/)?/, '');
  const imgUrl = getAssetUrl(`data/novels/${novelId}/illustrations/${cleanSrc}`);

  return (
    <div className="illustration-block">
      <button
        type="button"
        className="illustration-block-btn"
        onClick={() => onOpenLightbox?.(imgUrl, block.caption)}
        aria-label={block.caption ? `ขยายภาพ: ${block.caption}` : 'ขยายภาพประกอบ'}
      >
        <img
          src={imgUrl}
          alt={block.alt || block.caption || 'ภาพประกอบ'}
          className="illustration-block-img"
          loading="lazy"
        />
      </button>
      {block.caption && (
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{block.caption}</span>
      )}
    </div>
  );
};
