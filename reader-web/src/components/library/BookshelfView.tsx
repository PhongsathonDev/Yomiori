import React, { useState } from 'react';
import type { Novel } from '../../types';
import { getAssetUrl } from '../../utils/assets';
import { Play, Layers, PlusCircle, BookMarked, Sparkles, Edit3 } from 'lucide-react';
import { getChapterDialogueCount, type ChapterLike } from './helpers';

interface BookshelfViewProps {
  novels: Novel[];
  currentNovel: Novel;
  chapters: ChapterLike[];
  lastReadNovel: Novel;
  lastReadChapter?: ChapterLike;
  canEdit: boolean;
  onSelectNovel: (novel: Novel) => void;
  onOpenNovelDetail: (novel: Novel) => void;
  onSelectChapter: (chapterId: string, novelId?: string) => void;
  onEditNovel?: (novel: Novel) => void;
}

export const BookshelfView: React.FC<BookshelfViewProps> = ({
  novels,
  currentNovel,
  chapters,
  lastReadNovel,
  lastReadChapter,
  canEdit,
  onSelectNovel,
  onOpenNovelDetail,
  onSelectChapter,
  onEditNovel,
}) => {
  const [selectedTag, setSelectedTag] = useState<string>('all');

  const allTags = Array.from(new Set(novels.flatMap((n) => n.tags)));
  const filteredNovels =
    selectedTag === 'all' ? novels : novels.filter((n) => n.tags.includes(selectedTag));

  return (
    <div
      className="animate-fade-in"
      style={{
        maxWidth: '1160px',
        margin: '2rem auto 0 auto',
        padding: '0 1.5rem',
      }}
    >
      {/* HERO: CONTINUE READING BANNER */}
      {lastReadChapter && (
        <div
          className="glass-panel"
          style={{
            position: 'relative',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            padding: '1.5rem 1.85rem',
            border: '1px solid var(--border-medium)',
            boxShadow: 'var(--shadow-card)',
            marginBottom: '2.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '2rem',
            flexWrap: 'wrap',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flex: 1, minWidth: '300px' }}>
            <img
              src={getAssetUrl(lastReadNovel.coverUrl)}
              alt={lastReadNovel.title}
              style={{
                width: '70px',
                height: '100px',
                borderRadius: 'var(--radius-sm)',
                objectFit: 'cover',
                boxShadow: 'var(--shadow-card)',
                border: '1px solid var(--border-subtle)',
              }}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: 'var(--accent-primary)',
                    backgroundColor: 'var(--accent-subtle)',
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-xs)',
                  }}
                >
                  <Sparkles size={12} />
                  อ่านค้างไว้ล่าสุด
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {lastReadNovel.title.split('ผม')[0].split('แอบ')[0]}
                </span>
              </div>
              <h3
                style={{
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  color: 'var(--text-main)',
                  lineHeight: 1.35,
                  marginBottom: '4px',
                }}
              >
                {lastReadChapter.title}
              </h3>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-faint)' }}>
                ตอนที่ {lastReadChapter.chapterNumber} • {getChapterDialogueCount(lastReadChapter)} บรรทัดบทสนทนา
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <button
              onClick={() => onSelectChapter(lastReadChapter.id, lastReadChapter.novelId)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '0.7rem 1.4rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--accent-primary)',
                color: '#fff',
                border: 'none',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-card)',
                transition: 'all var(--transition-fast)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              <Play size={15} fill="#fff" />
              <span>อ่านต่อทันที</span>
            </button>
          </div>
        </div>
      )}

      {/* SHELF HEADER & FILTERS */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BookMarked size={24} color="var(--accent-primary)" />
            ชั้นวางหนังสือของฉัน (Bookshelf)
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            รวมนิยายที่กำลังติดตามและแปลในระบบ ({novels.length} เรื่อง • พร้อมอ่าน {chapters.length} ตอน)
          </p>
        </div>

        {/* Tag Filter Pills */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setSelectedTag('all')}
            style={{
              fontSize: '0.78rem',
              fontWeight: 600,
              padding: '4px 12px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-medium)',
              backgroundColor: selectedTag === 'all' ? 'var(--accent-primary)' : 'var(--bg-surface)',
              color: selectedTag === 'all' ? '#fff' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
            }}
          >
            ทั้งหมด ({novels.length})
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                padding: '4px 12px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--border-medium)',
                backgroundColor: selectedTag === tag ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: selectedTag === tag ? '#fff' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* NOVELS GRID */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.75rem',
        }}
      >
        {filteredNovels.map((novel) => {
          const novelChs = chapters.filter((c) => c.novelId === novel.id);
          const isSelected = novel.id === currentNovel.id;

          return (
            <div
              key={novel.id}
              onClick={() => onOpenNovelDetail(novel)}
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-lg)',
                border: `1.5px solid ${isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: isSelected ? '0 12px 30px rgba(236, 72, 153, 0.25)' : 'var(--shadow-card)',
                cursor: 'pointer',
                transition: 'all var(--transition-normal)',
                position: 'relative',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 16px 36px rgba(0, 0, 0, 0.4), 0 0 20px rgba(236, 72, 153, 0.2)';
                e.currentTarget.style.borderColor = 'var(--accent-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = isSelected ? '0 12px 30px rgba(236, 72, 153, 0.25)' : 'var(--shadow-card)';
                e.currentTarget.style.borderColor = isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)';
              }}
            >
              {/* Book Cover Container */}
              <div
                style={{
                  position: 'relative',
                  height: '320px',
                  overflow: 'hidden',
                  backgroundColor: '#121218',
                }}
              >
                <img
                  src={getAssetUrl(novel.coverUrl)}
                  alt={novel.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform var(--transition-slow)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(15, 15, 23, 0.95) 0%, rgba(15, 15, 23, 0.2) 50%, transparent 100%)',
                  }}
                />

                {/* Top Badges */}
                <div
                  style={{
                    position: 'absolute',
                    top: '10px',
                    left: '10px',
                    right: '10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span
                      style={{
                        backgroundColor: 'rgba(24, 24, 22, 0.75)',
                        backdropFilter: 'blur(4px)',
                        color: '#ede9e3',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-xs)',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                      }}
                    >
                      WN {novel.totalOriginalChapters} ตอน
                    </span>
                    <span
                      style={{
                        backgroundColor: '#50785c',
                        color: '#fff',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-xs)',
                      }}
                    >
                      ✨ พร้อมอ่าน {novelChs.length} ตอน
                    </span>
                  </div>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditNovel?.(novel);
                      }}
                      title="แก้ไขข้อมูลเรื่อง"
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(24, 24, 22, 0.85)',
                        border: '1px solid rgba(255, 255, 255, 0.25)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        transition: 'all var(--transition-fast)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--accent-primary)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(24, 24, 22, 0.85)';
                      }}
                    >
                      <Edit3 size={13} />
                    </button>
                  )}
                </div>

                {/* Overlay Title at bottom of cover */}
                <div style={{ position: 'absolute', bottom: '12px', left: '14px', right: '14px' }}>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    {novel.tags.slice(0, 2).map((t) => (
                      <span
                        key={t}
                        style={{
                          fontSize: '0.65rem',
                          fontWeight: 600,
                          padding: '1px 6px',
                          borderRadius: 'var(--radius-xs)',
                          backgroundColor: 'rgba(24, 24, 22, 0.75)',
                          color: '#ede9e3',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <h3
                    style={{
                      fontSize: '0.98rem',
                      fontWeight: 700,
                      lineHeight: 1.35,
                      color: '#fff',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textShadow: '0 1px 4px rgba(0,0,0,0.8)',
                    }}
                  >
                    {novel.title}
                  </h3>
                </div>
              </div>

              {/* Card Content & Action Buttons */}
              <div
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  flex: 1,
                }}
              >
                <div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-faint)', marginBottom: '8px' }}>
                    แต่งโดย: <strong style={{ color: 'var(--text-muted)' }}>{novel.author}</strong>
                  </div>
                  <p
                    style={{
                      fontSize: '0.8rem',
                      lineHeight: 1.55,
                      color: 'var(--text-muted)',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      marginBottom: '1rem',
                    }}
                  >
                    {novel.synopsis}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenNovelDetail(novel);
                    }}
                    style={{
                      flex: 1,
                      padding: '0.55rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-medium)',
                      color: 'var(--text-main)',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      transition: 'all var(--transition-fast)',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-elevated)')}
                  >
                    <Layers size={14} />
                    <span>สารบัญ & ข้อมูล</span>
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectNovel(novel);
                      if (novelChs.length > 0) {
                        onSelectChapter(novelChs[0].id, novel.id);
                      }
                    }}
                    style={{
                      flex: 1,
                      padding: '0.55rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--accent-primary)',
                      border: 'none',
                      color: '#fff',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <Play size={13} fill="#fff" />
                    <span>เปิดอ่าน</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add Novel Card Placeholder */}
        <div
          style={{
            borderRadius: 'var(--radius-lg)',
            border: '2px dashed var(--border-medium)',
            backgroundColor: 'transparent',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2.5rem 1.5rem',
            textAlign: 'center',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
            minHeight: '420px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent-primary)';
            e.currentTarget.style.backgroundColor = 'rgba(236, 72, 153, 0.03)';
            e.currentTarget.style.color = 'var(--text-main)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-medium)';
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--text-muted)';
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'rgba(236, 72, 153, 0.1)',
              color: 'var(--accent-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}
          >
            <PlusCircle size={28} />
          </div>
          <div style={{ fontWeight: 800, fontSize: '1.05rem', marginBottom: '6px' }}>+ เพิ่มนิยายเรื่องใหม่</div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-faint)', maxWidth: '220px', lineHeight: 1.5 }}>
            วางไฟล์เนื้อหาในโฟลเดอร์ <code style={{ color: 'var(--accent-primary)' }}>{'novels_source/<novel-id>/'}</code> เพื่อแปลงเข้าสู่ระบบ
          </p>
        </div>
      </div>
    </div>
  );
};
