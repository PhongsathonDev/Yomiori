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
    <figure className="illustration">
      <div className="illustration-frame">
        <button
          type="button"
          className="illustration-frame-btn"
          onClick={() => onOpenLightbox?.(imgUrl, block.caption)}
          aria-label={block.caption ? `ขยายภาพ: ${block.caption}` : 'ขยายภาพประกอบ'}
        >
          <img
            src={imgUrl}
            alt={block.alt || block.caption || 'ภาพประกอบ'}
            loading="lazy"
          />
        </button>
      </div>
      {block.caption && <figcaption>{block.caption}</figcaption>}
    </figure>
  );
};
