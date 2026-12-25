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
  avatarStyle,
  canEdit,
  onOpenQuickFix,
  onOpenCharacterDetail,
}) => {
  const character = characters.find((c) => c.id === block.speakerId);
  const color = character?.color || 'var(--accent-primary)';
  const name = character?.name || block.speakerName;
  const role = character?.role;
  const avatarUrl = character?.avatarUrl;

  const effectiveStyle: AvatarStyle =
    avatarStyle === 'avatar_with_badge'
      ? 'vn_card'
      : avatarStyle === 'badge_only'
        ? 'washi_paper'
        : avatarStyle;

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

  const renderQuickFixBtn = () => {
    if (!canEdit) return null;
    return (
      <button
        type="button"
        onClick={() => onOpenQuickFix(block)}
        className="quick-fix-btn speaker-quickfix-btn"
        title="สลับตัวละครหรือแก้ไขคนพูด"
        style={{ ['--speaker-color' as string]: color }}
      >
        <UserCheck size={12} color={color} />
        <span>สลับคนพูด</span>
      </button>
    );
  };

  if (effectiveStyle === 'minimal_quote') {
    return (
      <div className="dialogue-card dialogue-card-quote" style={{ borderLeftColor: color }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <div className="speaker-trigger" onClick={handleCharacterClick} title="คลิกเพื่อดูรูปเต็มและรายละเอียดตัวละคร">
            {avatarUrl ? (
              <img
                src={getAssetUrl(avatarUrl)}
                alt={name}
                style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', border: `1.5px solid ${color}`, boxShadow: `0 1px 4px ${color}25`, flexShrink: 0 }}
              />
            ) : (
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: color, boxShadow: `0 0 6px ${color}90`, display: 'inline-block', flexShrink: 0, margin: '0 2px' }} />
            )}
            <span style={{ fontSize: '0.88rem', fontWeight: 700, color, letterSpacing: '0.01em' }}>{name}</span>
            {role && (
              <span style={{ fontSize: '0.68rem', padding: '1px 6px', borderRadius: 'var(--radius-full)', backgroundColor: `${color}15`, color, fontWeight: 500, border: `1px solid ${color}25` }}>
                {role}
              </span>
            )}
          </div>
          {renderQuickFixBtn()}
        </div>
        <div className="dialogue-text">{block.text}</div>
      </div>
    );
  }

  if (effectiveStyle === 'chat_bubble') {
    return (
      <div className="dialogue-card dialogue-card-bubble" style={{ borderColor: `${color}40` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.55rem' }}>
          <div className="speaker-trigger" onClick={handleCharacterClick} title="คลิกเพื่อดูรูปเต็มและรายละเอียดตัวละคร">
            {avatarUrl ? (
              <img
                src={getAssetUrl(avatarUrl)}
                alt={name}
                style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover', border: `1.5px solid ${color}` }}
              />
            ) : (
              <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: `${color}20`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700 }}>
                {name.charAt(0)}
              </div>
            )}
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color }}>{name}</span>
            {role && (
              <span style={{ fontSize: '0.65rem', padding: '1px 6px', borderRadius: 'var(--radius-full)', backgroundColor: `${color}15`, color, fontWeight: 500 }}>
                {role}
              </span>
            )}
          </div>
          {renderQuickFixBtn()}
        </div>
        <div className="dialogue-text">{block.text}</div>
      </div>
    );
  }

  if (effectiveStyle === 'washi_paper') {
    return (
      <div className="dialogue-card dialogue-card-washi" style={{ borderLeftColor: color }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.55rem' }}>
          <div className="speaker-trigger" style={{ gap: '6px' }} onClick={handleCharacterClick} title="คลิกเพื่อดูรูปเต็มและรายละเอียดตัวละคร">
            {avatarUrl ? (
              <img
                src={getAssetUrl(avatarUrl)}
                alt={name}
                style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover', border: `1.5px solid ${color}`, marginRight: '2px', flexShrink: 0 }}
              />
            ) : (
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: color, display: 'inline-block', marginRight: '2px' }} />
            )}
            <span style={{ fontSize: '0.86rem', fontWeight: 700, color, letterSpacing: '0.01em' }}>{name}</span>
            {role && (
              <span style={{ fontSize: '0.68rem', padding: '1px 6px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--bg-app)', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}>
                {role}
              </span>
            )}
          </div>
          {renderQuickFixBtn()}
        </div>
        <div className="dialogue-text">{block.text}</div>
      </div>
    );
  }

  return (
    <div
      className="dialogue-card dialogue-card-vn"
      style={{
        borderLeftColor: color,
        background: `linear-gradient(135deg, ${color}0b 0%, var(--bg-surface) 38%, var(--bg-surface) 100%)`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.7rem' }}>
        <div
          className="speaker-trigger"
          onClick={handleCharacterClick}
          title="คลิกเพื่อดูรูปเต็มและรายละเอียดตัวละคร"
          style={{
            backgroundColor: 'var(--bg-surface-elevated)',
            border: `1px solid ${color}35`,
            borderRadius: 'var(--radius-full)',
            padding: avatarUrl ? '3px 12px 3px 4px' : '4px 12px',
            boxShadow: `0 1px 4px ${color}12`,
          }}
        >
          {avatarUrl ? (
            <img
              src={getAssetUrl(avatarUrl)}
              alt={name}
              style={{ width: '26px', height: '26px', borderRadius: '50%', objectFit: 'cover', border: `1.5px solid ${color}`, flexShrink: 0 }}
            />
          ) : (
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: color, boxShadow: `0 0 6px ${color}90`, display: 'inline-block', flexShrink: 0 }} />
          )}
          <span style={{ fontSize: '0.86rem', fontWeight: 700, color, letterSpacing: '0.01em', lineHeight: 1.2 }}>
            {name}
          </span>
          {role && (
            <span style={{ fontSize: '0.65rem', padding: '1px 6px', borderRadius: 'var(--radius-full)', backgroundColor: `${color}18`, color, fontWeight: 600, border: `1px solid ${color}30`, lineHeight: 1.3 }}>
              {role}
            </span>
          )}
        </div>
        {renderQuickFixBtn()}
      </div>
      <div className="dialogue-text">{block.text}</div>
    </div>
  );
};
