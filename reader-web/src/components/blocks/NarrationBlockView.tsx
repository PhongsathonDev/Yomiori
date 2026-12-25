import React from 'react';
import { Edit3 } from 'lucide-react';
import type { NarrationBlock } from '../../types';

interface NarrationBlockViewProps {
  block: NarrationBlock;
  canEdit: boolean;
  onOpenQuickFix: (block: NarrationBlock) => void;
}

export const NarrationBlockView: React.FC<NarrationBlockViewProps> = ({
  block,
  canEdit,
  onOpenQuickFix,
}) => (
  <div className="narration-block-wrapper" style={{ position: 'relative' }}>
    <p className="narration-block">{block.text}</p>
    {canEdit && (
      <button
        type="button"
        onClick={() => onOpenQuickFix(block)}
        className="quick-fix-btn"
        title="แก้ไข: ระบุว่าบรรทัดนี้เป็นบทพูด"
        style={{
          position: 'absolute',
          right: '-10px',
          top: '0px',
          background: 'var(--bg-surface-elevated)',
          border: '1px solid var(--border-medium)',
          borderRadius: 'var(--radius-full)',
          padding: '4px 8px',
          cursor: 'pointer',
          fontSize: '0.72rem',
          color: 'var(--text-faint)',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <Edit3 size={12} />
        <span>แก้เป็นบทพูด</span>
      </button>
    )}
  </div>
);
