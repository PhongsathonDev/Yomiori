import React from 'react';
import { X } from 'lucide-react';
import { useModalA11y } from '../hooks/useModalA11y';

export interface LightboxImage {
  url: string;
  title?: string;
  caption?: string;
}

interface ImageLightboxModalProps {
  image: LightboxImage | null;
  onClose: () => void;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({ image, onClose }) => {
  const dialogProps = useModalA11y(!!image, onClose);
  if (!image) return null;

  return (
    <div className="lightbox-overlay" onClick={onClose} {...dialogProps} aria-label={image.title || 'ภาพประกอบ'}>
      <button
        type="button"
        className="lightbox-close"
        onClick={onClose}
        aria-label="ปิดภาพขยาย"
      >
        <X size={22} />
      </button>
      <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
        <img src={image.url} alt={image.title || image.caption || 'ภาพประกอบ'} className="lightbox-image" />
        {(image.title || image.caption) && (
          <div className="lightbox-caption-box">
            {image.title && <div className="lightbox-title">{image.title}</div>}
            {image.caption && <div className="lightbox-caption">{image.caption}</div>}
          </div>
        )}
      </div>
    </div>
  );
};
