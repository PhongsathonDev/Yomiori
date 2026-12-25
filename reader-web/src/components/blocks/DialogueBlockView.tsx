import React from 'react';
import { UserCheck } from 'lucide-react';
import type { AvatarStyle, Character, DialogueBlock } from '../../types';
import { getAssetUrl } from '../../utils/assets';

interface DialogueBlockViewProps {
  block: DialogueBlock;
  characters: Character[];
  avatarStyle: AvatarStyle;
  canEdit: boolean;
  onOpenQuickFix: (block: DialogueBlock) => void;
  onOpenCharacterDetail?: (character: Character) => void;
}

export const DialogueBlockView: React.FC<DialogueBlockViewProps> = ({
  block,
  characters,
  canEdit,
  onOpenQuickFix,
  onOpenCharacterDetail,
}) => {
  const character = characters.find((c) => c.id === block.speakerId);
  const color = character?.color || '#a8452f';
  const name = character?.name || block.speakerName;
  const role = character?.role;
  const avatarUrl = character?.avatarUrl;

  const handleCharacterClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onOpenCharacterDetail) return;
    const targetChar: Character = character || {
      id: block.speakerId || 'unknown',
      name,
      color,
      role: role || 'ตัวละครประกอบ',
    };
    onOpenCharacterDetail(targetChar);
  };

  return (
    <div className="speech" style={{ ['--char' as string]: color }}>
      <div className="speech-head-row">
        {onOpenCharacterDetail ? (
          <button
            type="button"
            className="speech-who speech-who-btn"
            onClick={handleCharacterClick}
            title="คลิกเพื่อดูรูปเต็มและรายละเอียดตัวละคร"
          >
            {avatarUrl ? (
              <img src={getAssetUrl(avatarUrl)} alt="" loading="lazy" />
            ) : (
              <span className="dot" aria-hidden="true" />
            )}
            <span>{name}</span>
            {role && <span className="speech-role">{role}</span>}
          </button>
        ) : (
          <div className="speech-who">
            {avatarUrl ? (
              <img src={getAssetUrl(avatarUrl)} alt="" loading="lazy" />
            ) : (
              <span className="dot" aria-hidden="true" />
            )}
            <span>{name}</span>
            {role && <span className="speech-role">{role}</span>}
          </div>
        )}

        {canEdit && (
          <button
            type="button"
            onClick={() => onOpenQuickFix(block)}
            className="quick-fix-btn"
            title="สลับตัวละครหรือแก้ไขคนพูด"
          >
            <UserCheck size={12} />
            <span>สลับคนพูด</span>
          </button>
        )}
      </div>
      <p className="speech-text">{block.text}</p>
    </div>
  );
};
