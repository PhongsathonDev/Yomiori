import React, { useState } from 'react';
import type { Character, Novel } from '../../types';
import { getAssetUrl } from '../../utils/assets';
import {
  BookOpen,
  Users,
  Play,
  ChevronRight,
  Layers,
  Search,
  ArrowLeft,
  Sparkles,
  Edit3,
  Clock,
  MessageSquare,
  ArrowUpDown,
} from 'lucide-react';
import { getChapterCharCount, getChapterDialogueCount, type ChapterLike } from './helpers';

interface NovelDetailViewProps {
  currentNovel: Novel;
  novelChapters: ChapterLike[];
  novelCharacters: Character[];
  firstStoryChapter?: ChapterLike;
  lastReadChapter?: ChapterLike;
  lastReadChapterId: string;
  canEdit: boolean;
  onBackToShelf: () => void;
  onSelectChapter: (chapterId: string, novelId?: string) => void;
  onOpenRoster: () => void;
  onOpenCharacterDetail?: (character: Character) => void;
  onEditNovel?: (novel: Novel) => void;
}

export const NovelDetailView: React.FC<NovelDetailViewProps> = ({
  currentNovel,
  novelChapters,
  novelCharacters,
  firstStoryChapter,
  lastReadChapter,
  lastReadChapterId,
  canEdit,
  onBackToShelf,
  onSelectChapter,
  onOpenRoster,
  onOpenCharacterDetail,
  onEditNovel,
}) => {
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredChapters = novelChapters
    .filter(
      (ch) =>
        ch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(ch.chapterNumber).includes(searchQuery)
    )
    .sort((a, b) => (sortOrder === 'asc' ? a.chapterNumber - b.chapterNumber : b.chapterNumber - a.chapterNumber));

  return (
    <div
      className="animate-fade-in"
      style={{
        maxWidth: '1160px',
        margin: '2rem auto 0 auto',
        padding: '0 1.5rem',
      }}
    >
      {/* Breadcrumb Navigation */}
      <div style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', fontSize: '0.86rem' }}>
        <button
          onClick={onBackToShelf}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            background: 'transparent',
            border: 'none',
            padding: '2px 4px',
            marginLeft: '-4px',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-muted)',
            fontSize: '0.86rem',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--accent-primary)';
            e.currentTarget.style.textDecoration = 'underline';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-muted)';
            e.currentTarget.style.textDecoration = 'none';
          }}
          title="กลับไปที่ชั้นวางนิยาย"
        >
          <ArrowLeft size={14} />
          <span>กลับชั้นวางนิยาย</span>
        </button>
        <span style={{ color: 'var(--text-faint)', userSelect: 'none' }}>/</span>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem', fontWeight: 500 }}>
          {currentNovel.title}
        </span>
      </div>

      {/* MAIN NOVEL SHOWCASE */}
      <div
        className="glass-panel"
        style={{
          position: 'relative',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          padding: '2.5rem',
          border: '1px solid var(--border-medium)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            flexDirection: 'row',
            gap: '2.5rem',
            alignItems: 'stretch',
            flexWrap: 'wrap',
          }}
        >
          {/* Novel Cover */}
          <div style={{ flexShrink: 0, position: 'relative', display: 'flex', alignItems: 'center' }}>
            <img
              src={getAssetUrl(currentNovel.coverUrl)}
              alt={currentNovel.title}
              style={{
                width: '210px',
                height: '300px',
                borderRadius: 'var(--radius-sm)',
                objectFit: 'cover',
                boxShadow: 'var(--shadow-elevated)',
                border: '1px solid var(--border-medium)',
              }}
            />
          </div>

          {/* Novel Meta Details */}
          <div style={{ flex: 1, minWidth: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {/* Tags */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
              {currentNovel.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-xs)',
                    backgroundColor: 'var(--accent-subtle)',
                    color: 'var(--accent-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>

            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, lineHeight: 1.4, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
              {currentNovel.title}
            </h1>

            {currentNovel.originalTitle && (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.9rem', fontStyle: 'italic' }}>
                {currentNovel.originalTitle}
              </div>
            )}

            {/* Credits */}
            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem', flexWrap: 'wrap' }}>
              <div>
                <span style={{ color: 'var(--text-faint)' }}>ผู้แต่ง: </span>
                <strong style={{ color: 'var(--text-main)' }}>{currentNovel.author}</strong>
              </div>
              {currentNovel.artist && (
                <div>
                  <span style={{ color: 'var(--text-faint)' }}>ภาพประกอบ: </span>
                  <strong style={{ color: 'var(--text-main)' }}>{currentNovel.artist}</strong>
                </div>
              )}
              {currentNovel.translator && (
                <div>
                  <span style={{ color: 'var(--text-faint)' }}>ผู้แปล: </span>
                  <strong style={{ color: 'var(--text-main)' }}>{currentNovel.translator}</strong>
                </div>
              )}
              {currentNovel.translationSource && (
                <div>
                  <span style={{ color: 'var(--text-faint)' }}>แหล่งแปลไทย: </span>
                  <a
                    href={currentNovel.translationSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`เปิดแหล่งแปลไทย ${currentNovel.translationSource.name} (แท็บใหม่)`}
                    style={{ color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: '3px' }}
                  >
                    {currentNovel.translationSource.name}
                  </a>
                </div>
              )}
            </div>

            {/* Synopsis */}
            <p style={{ fontSize: '0.88rem', lineHeight: 1.7, color: 'var(--text-muted)', marginBottom: '1.5rem', textAlign: 'justify' }}>
              {currentNovel.synopsis}
            </p>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {novelChapters.length > 0 && lastReadChapter ? (
                <>
                  <button
                    onClick={() => onSelectChapter(lastReadChapter.id, currentNovel.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '0.75rem 1.6rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--accent-primary)',
                      color: '#fff',
                      border: 'none',
                      fontWeight: 600,
                      fontSize: '0.92rem',
                      cursor: 'pointer',
                      boxShadow: 'var(--shadow-card)',
                      transition: 'all var(--transition-fast)',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
                    onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
                  >
                    <Play size={16} fill="#fff" />
                    <span>อ่านต่อ {lastReadChapter.title.split('—')[0]}</span>
                  </button>

                  <button
                    onClick={() => firstStoryChapter && onSelectChapter(firstStoryChapter.id, currentNovel.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '0.75rem 1.4rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-medium)',
                      color: 'var(--text-main)',
                      fontWeight: 600,
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface)')}
                  >
                    <BookOpen size={16} />
                    <span>เริ่มอ่านตอนที่ 1</span>
                  </button>
                </>
              ) : (
                <div style={{ padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  กำลังรอแปลงตอนเข้าสู่ระบบ
                </div>
              )}

              {canEdit && (
                <button
                  onClick={() => onEditNovel?.(currentNovel)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '0.75rem 1.3rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--accent-primary)',
                    color: 'var(--accent-primary)',
                    fontWeight: 600,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--accent-primary)';
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--bg-surface)';
                    e.currentTarget.style.color = 'var(--accent-primary)';
                  }}
                >
                  <Edit3 size={15} />
                  <span>แก้ไขข้อมูลเรื่อง</span>
                </button>
              )}

              <div style={{ fontSize: '0.82rem', color: 'var(--text-faint)', marginLeft: 'auto' }}>
                พร้อมอ่านแล้ว {novelChapters.length} ตอน / ทั้งหมด {currentNovel.totalOriginalChapters} ตอน
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* NOVEL CHARACTERS HIGHLIGHT */}
      {novelCharacters.length > 0 && (
        <div style={{ marginTop: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={18} color="var(--accent-primary)" />
              ตัวละครในเรื่องนี้ ({novelCharacters.length} ตัวละครหลัก)
            </h3>
            <button
              onClick={onOpenRoster}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--accent-primary)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>ดูสมุดรายชื่อตัวละครทั้งหมด</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {novelCharacters.map((char) => (
              <div
                key={char.id}
                onClick={() => (onOpenCharacterDetail ? onOpenCharacterDetail(char) : onOpenRoster())}
                title={`คลิกเพื่อดูข้อมูลและรูปตัวละคร ${char.name}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-surface)',
                  border: `1.5px solid ${char.color}30`,
                  boxShadow: 'var(--shadow-card)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.borderColor = char.color;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = `${char.color}30`;
                }}
              >
                {char.avatarUrl ? (
                  <img
                    src={getAssetUrl(char.avatarUrl)}
                    alt={char.name}
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: `2px solid ${char.color}`,
                      boxShadow: `0 3px 10px ${char.color}35`,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '50%',
                      backgroundColor: `${char.color}25`,
                      border: `2px solid ${char.color}`,
                      color: char.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '1.2rem',
                    }}
                  >
                    {char.name.charAt(0)}
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>{char.name}</div>
                  <div style={{ fontSize: '0.75rem', color: char.color, fontWeight: 500, marginTop: '2px' }}>{char.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CHAPTERS DIRECTORY */}
      <div style={{ marginTop: '2.5rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layers size={20} color="var(--accent-primary)" />
              สารบัญตอน ({novelChapters.length} ตอนพร้อมอ่าน)
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>เลือกตอนที่ต้องการเพื่อเริ่มอ่าน</p>
          </div>

          {/* Controls: Sort Order + Search Box */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              title={sortOrder === 'asc' ? 'สลับเป็นตอนล่าสุดก่อน' : 'สลับเป็นตอนแรกก่อน'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '0.55rem 0.95rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-medium)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-main)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                boxShadow: 'var(--shadow-card)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface)')}
            >
              <ArrowUpDown size={14} style={{ color: 'var(--accent-primary)' }} />
              <span>{sortOrder === 'asc' ? 'ตอนแรกก่อน (แรก → ล่าสุด)' : 'ตอนล่าสุดก่อน (ล่าสุด → แรก)'}</span>
            </button>

            <div style={{ position: 'relative', minWidth: '220px' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }}
              />
              <input
                type="text"
                placeholder="ค้นหาชื่อตอน หรือเลขตอน..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.55rem 1rem 0.55rem 2.2rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-medium)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-main)',
                  fontSize: '0.85rem',
                  outline: 'none',
                }}
              />
            </div>
          </div>
        </div>

        {/* Chapters Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
          {filteredChapters.map((ch) => {
            const isLastRead = ch.id === lastReadChapterId;
            const dialogueCount = getChapterDialogueCount(ch);
            const totalLength = getChapterCharCount(ch);
            const estMinutes = Math.max(1, Math.round(totalLength / 450));

            return (
              <div
                key={ch.id}
                onClick={() => onSelectChapter(ch.id, currentNovel.id)}
                style={{
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-surface)',
                  border: `1.5px solid ${isLastRead ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-elevated)';
                  e.currentTarget.style.borderColor = 'var(--accent-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-card)';
                  e.currentTarget.style.borderColor = isLastRead ? 'var(--accent-primary)' : 'var(--border-subtle)';
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: 'var(--accent-primary)',
                        backgroundColor: 'var(--accent-subtle)',
                        padding: '3px 9px',
                        borderRadius: 'var(--radius-xs)',
                        letterSpacing: '0.02em',
                      }}
                    >
                      ตอนที่ {ch.chapterNumber}
                    </span>

                    {isLastRead && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-xs)',
                          backgroundColor: 'rgba(236, 72, 153, 0.12)',
                          color: 'var(--accent-primary)',
                          border: '1px solid rgba(236, 72, 153, 0.3)',
                        }}
                      >
                        <Sparkles size={11} /> อ่านค้างไว้
                      </span>
                    )}
                  </div>

                  <h4
                    style={{
                      fontSize: '1rem',
                      fontWeight: 700,
                      color: 'var(--text-main)',
                      lineHeight: 1.45,
                      marginTop: '0.65rem',
                      marginBottom: '0.5rem',
                    }}
                  >
                    {ch.title}
                  </h4>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '1.25rem',
                    paddingTop: '0.85rem',
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={13} style={{ color: 'var(--text-faint)' }} />
                      ~{estMinutes} นาที
                    </span>
                    <span style={{ color: 'var(--border-medium)' }}>•</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <MessageSquare size={13} style={{ color: 'var(--text-faint)' }} />
                      บทสนทนา {dialogueCount} บรรทัด
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--accent-primary)', fontWeight: 600, fontSize: '0.82rem' }}>
                    <span>อ่าน</span>
                    <ChevronRight size={14} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
