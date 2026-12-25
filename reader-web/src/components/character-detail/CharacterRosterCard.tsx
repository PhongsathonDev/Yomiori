import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { Character } from '../../types';
import { getAssetUrl } from '../../utils/assets';

interface CharacterRosterCardProps {
  character: Character;
  isClickable: boolean;
  onClick: () => void;
}

export const CharacterRosterCard: React.FC<CharacterRosterCardProps> = ({
  character,
  isClickable,
  onClick,
}) => {
  const charColor = character.color || 'var(--accent-primary)';

  return (
    <div
      className={`char-roster-card ${isClickable ? 'char-roster-card--clickable' : ''}`}
      style={{ ['--char-color' as string]: charColor }}
      onClick={onClick}
      title={isClickable ? `คลิกเพื่อดูภาพเต็มและรายละเอียดของ ${character.name}` : undefined}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '4px', backgroundColor: charColor }} />

      <div
        style={{
          width: '68px',
          height: '68px',
          minWidth: '68px',
          minHeight: '68px',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          flexShrink: 0,
          border: `2px solid ${charColor}40`,
          boxShadow: `0 2px 8px ${charColor}20`,
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        {character.avatarUrl ? (
          <img
            src={getAssetUrl(character.avatarUrl)}
            alt={character.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: `${charColor}15`,
              color: charColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '1.4rem',
              userSelect: 'none',
            }}
          >
            {character.name.charAt(0)}
          </div>
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.25 }}>
              {character.name}
            </h3>
            {character.role && (
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: `${charColor}15`,
                  color: charColor,
                  border: `1px solid ${charColor}35`,
                  whiteSpace: 'nowrap',
                }}
              >
                {character.role}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: charColor,
                boxShadow: `0 0 6px ${charColor}60`,
              }}
              title="สีประจำตัวละคร"
            />
            {isClickable && <ChevronRight size={16} style={{ color: 'var(--text-faint)' }} />}
          </div>
        </div>

        {character.aliases && character.aliases.length > 0 && (
          <div
            style={{
              fontSize: '0.76rem',
              color: 'var(--text-faint)',
              marginBottom: '4px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            ชื่อเรียกอื่น: {character.aliases.join(' · ')}
          </div>
        )}

        {character.description && (
          <p
            style={{
              fontSize: '0.83rem',
              color: 'var(--text-muted)',
              lineHeight: 1.5,
              margin: 0,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {character.description}
          </p>
        )}
      </div>
    </div>
  );
};
