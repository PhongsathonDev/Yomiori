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
  <div className="prose-block-wrap">
    <p className="narration">{block.text}</p>
    {canEdit && (
      <button
        type="button"
        onClick={() => onOpenQuickFix(block)}
        className="quick-fix-btn quick-fix-btn--narration"
        title="แก้ไข: ระบุว่าบรรทัดนี้เป็นบทพูด"
      >
        <Edit3 size={12} />
        <span>แก้เป็นบทพูด</span>
      </button>
    )}
  </div>
);
