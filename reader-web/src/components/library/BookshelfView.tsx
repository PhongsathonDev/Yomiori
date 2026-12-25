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
    <div className="page-container animate-fade-in">
      {lastReadChapter && (
        <div className="glass-panel continue-banner">
          <div className="continue-banner-info">
            <img
              src={getAssetUrl(lastReadNovel.coverUrl)}
              alt={lastReadNovel.title}
              className="continue-banner-cover"
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                <span className="chapter-badge-last-read">
                  <Sparkles size={12} />
                  อ่านค้างไว้ล่าสุด
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {lastReadNovel.title.split('ผม')[0].split('แอบ')[0]}
                </span>
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.35, marginBottom: '4px' }}>
                {lastReadChapter.title}
              </h3>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-faint)' }}>
                ตอนที่ {lastReadChapter.chapterNumber} • {getChapterDialogueCount(lastReadChapter)} บรรทัดบทสนทนา
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => onSelectChapter(lastReadChapter.id, lastReadChapter.novelId)}
          >
            <Play size={15} fill="#fff" />
            <span>อ่านต่อทันที</span>
          </button>
        </div>
      )}

      <div className="shelf-header">
        <div>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BookMarked size={24} color="var(--accent-primary)" />
            ชั้นวางหนังสือของฉัน (Bookshelf)
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            รวมนิยายที่กำลังติดตามและแปลในระบบ ({novels.length} เรื่อง • พร้อมอ่าน {chapters.length} ตอน)
          </p>
        </div>

        <div className="tag-filter-list">
          <button
            type="button"
            className={`tag-pill ${selectedTag === 'all' ? 'tag-pill--active' : ''}`}
            onClick={() => setSelectedTag('all')}
          >
            ทั้งหมด ({novels.length})
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`tag-pill ${selectedTag === tag ? 'tag-pill--active' : ''}`}
              onClick={() => setSelectedTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="novel-grid">
        {filteredNovels.map((novel) => {
          const novelChs = chapters.filter((c) => c.novelId === novel.id);
          const isSelected = novel.id === currentNovel.id;

          return (
            <div
              key={novel.id}
              className={`novel-card ${isSelected ? 'novel-card--selected' : ''}`}
              onClick={() => onOpenNovelDetail(novel)}
            >
              <div className="novel-card-cover-wrap">
                <img
                  src={getAssetUrl(novel.coverUrl)}
                  alt={novel.title}
                  className="novel-card-cover"
                  loading="lazy"
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(15, 15, 23, 0.95) 0%, rgba(15, 15, 23, 0.2) 50%, transparent 100%)',
                  }}
                />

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
                      พร้อมอ่าน {novelChs.length} ตอน
                    </span>
                  </div>

                  {canEdit && (
                    <button
                      type="button"
                      className="novel-card-edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditNovel?.(novel);
                      }}
                      title="แก้ไขข้อมูลเรื่อง"
                      aria-label={`แก้ไขข้อมูล ${novel.title}`}
                    >
                      <Edit3 size={13} />
                    </button>
                  )}
                </div>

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

              <div className="novel-card-body">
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

                <div className="novel-card-actions">
                  <button
                    type="button"
                    className="novel-card-btn-secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenNovelDetail(novel);
                    }}
                  >
                    <Layers size={14} />
                    <span>สารบัญ & ข้อมูล</span>
                  </button>

                  <button
                    type="button"
                    className="novel-card-btn-primary"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectNovel(novel);
                      if (novelChs.length > 0) {
                        onSelectChapter(novelChs[0].id, novel.id);
                      }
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

        <div className="novel-add-card">
          <div className="novel-add-icon">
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
