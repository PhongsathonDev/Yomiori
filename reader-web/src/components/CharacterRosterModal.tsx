import React, { useState, useMemo } from 'react';
import type { Character } from '../types';
import { Users, X, Search, Sparkles } from 'lucide-react';
import { useModalA11y } from '../hooks/useModalA11y';
import { CharacterRosterCard } from './character-detail/CharacterRosterCard';

interface CharacterRosterModalProps {
  characters: Character[];
  isOpen: boolean;
  onClose: () => void;
  novelTitle?: string;
  onSelectCharacter?: (character: Character) => void;
}

export const CharacterRosterModal: React.FC<CharacterRosterModalProps> = ({
  characters,
  isOpen,
  onClose,
  novelTitle,
  onSelectCharacter,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'with-avatar'>('all');

  const filteredCharacters = useMemo(() => {
    return characters.filter((char) => {
      const matchesSearch =
        char.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (char.role && char.role.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (char.aliases && char.aliases.some((a) => a.toLowerCase().includes(searchQuery.toLowerCase())));

      if (!matchesSearch) return false;
      if (filterType === 'with-avatar') {
        return Boolean(char.avatarUrl);
      }
      return true;
    });
  }, [characters, searchQuery, filterType]);

  const hasAvatarCount = useMemo(() => characters.filter((c) => Boolean(c.avatarUrl)).length, [characters]);

  const dialogProps = useModalA11y(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        zIndex: 250,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
      }}
      onClick={onClose}
    >
      <div
        className="animate-slide-up"
        {...dialogProps}
        aria-label="รายชื่อตัวละคร"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-medium)',
          borderRadius: 'var(--radius-lg)',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-elevated)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--accent-subtle)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-primary)',
                flexShrink: 0,
              }}
            >
              <Users size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.3 }}>
                ทำเนียบตัวละคร{novelTitle ? `: ${novelTitle}` : ''}
              </h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                รายชื่อและบทบาทตัวละครในเรื่อง ({characters.length} ตัวละคร)
              </p>
            </div>
          </div>
          <button type="button" className="modal-close-icon-btn" onClick={onClose} aria-label="ปิดหน้าต่าง">
            <X size={20} />
          </button>
        </div>

        <div
          style={{
            padding: '0.85rem 1.5rem',
            borderBottom: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface-elevated)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 200px', display: 'flex', alignItems: 'center' }}>
            <Search size={15} style={{ position: 'absolute', left: '10px', color: 'var(--text-faint)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="ค้นหาชื่อตัวละคร, บทบาท..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '6px 10px 6px 32px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-medium)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-main)',
                fontSize: '0.84rem',
                outline: 'none',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ position: 'absolute', right: '8px', background: 'transparent', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', fontSize: '0.8rem', padding: '2px 4px' }}
              >
                ✕
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setFilterType('all')}
              style={{
                padding: '5px 10px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid',
                borderColor: filterType === 'all' ? 'var(--accent-primary)' : 'var(--border-subtle)',
                backgroundColor: filterType === 'all' ? 'var(--accent-subtle)' : 'var(--bg-surface)',
                color: filterType === 'all' ? 'var(--accent-primary)' : 'var(--text-muted)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ทั้งหมด ({characters.length})
            </button>
            {hasAvatarCount > 0 && (
              <button
                type="button"
                onClick={() => setFilterType('with-avatar')}
                style={{
                  padding: '5px 10px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid',
                  borderColor: filterType === 'with-avatar' ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  backgroundColor: filterType === 'with-avatar' ? 'var(--accent-subtle)' : 'var(--bg-surface)',
                  color: filterType === 'with-avatar' ? 'var(--accent-primary)' : 'var(--text-muted)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                มีภาพประกอบ ({hasAvatarCount})
              </button>
            )}
          </div>
        </div>

        <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.85rem', flex: 1 }}>
          {filteredCharacters.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              ไม่พบตัวละครที่ตรงกับคำค้นหา &ldquo;{searchQuery}&rdquo;
            </div>
          ) : (
            filteredCharacters.map((char) => (
              <CharacterRosterCard
                key={char.id}
                character={char}
                isClickable={Boolean(onSelectCharacter)}
                onClick={() => {
                  if (onSelectCharacter) {
                    onSelectCharacter(char);
                    onClose();
                  }
                }}
              />
            ))
          )}
        </div>

        <div
          style={{
            padding: '0.85rem 1.5rem',
            borderTop: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface-elevated)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <Sparkles size={14} color="var(--accent-primary)" />
            <span>คลิกที่ตัวละครเพื่อดูภาพวาดเต็มและประวัติ</span>
          </div>
          <button type="button" className="modal-footer-close-btn" onClick={onClose}>
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};
