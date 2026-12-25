import React, { useMemo, useState } from 'react';
import type { Novel } from '../../types';
import type { ReadingProgressMap } from '../../services/storage';
import { getAssetUrl } from '../../utils/assets';
import { Edit3 } from 'lucide-react';
import { cleanChapterTitle, type ChapterLike } from './helpers';

interface BookshelfViewProps {
  novels: Novel[];
  chapters: ChapterLike[];
  lastReadNovel: Novel;
  lastReadChapter?: ChapterLike;
  readingProgress?: ReadingProgressMap;
  canEdit: boolean;
  onOpenNovelDetail: (novel: Novel) => void;
  onSelectChapter: (chapterId: string, novelId?: string) => void;
  onEditNovel?: (novel: Novel) => void;
}

export const BookshelfView: React.FC<BookshelfViewProps> = ({
  novels,
  chapters,
  lastReadNovel,
  lastReadChapter,
  readingProgress,
  canEdit,
  onOpenNovelDetail,
  onSelectChapter,
  onEditNovel,
}) => {
  const [selectedTag, setSelectedTag] = useState<string>('all');

  const allTags = useMemo(
    () => Array.from(new Set(novels.flatMap((n) => n.tags))).sort((a, b) => a.localeCompare(b)),
    [novels]
  );

  const filteredNovels =
    selectedTag === 'all' ? novels : novels.filter((n) => n.tags.includes(selectedTag));

  const chaptersByNovel = useMemo(() => {
    const map = new Map<string, ChapterLike[]>();
    for (const ch of chapters) {
      const list = map.get(ch.novelId);
      if (list) list.push(ch);
      else map.set(ch.novelId, [ch]);
    }
    return map;
  }, [chapters]);

  const heroNovelChapters = chaptersByNovel.get(lastReadNovel.id) || [];
  const heroRecord = readingProgress?.[lastReadNovel.id];
  const isResume = Boolean(heroRecord && lastReadChapter && heroRecord.chapterId === lastReadChapter.id);
  const heroPercent =
    isResume && heroRecord
      ? Math.max(0, Math.min(100, Math.round(heroRecord.scrollPercent ?? 0)))
      : 0;

  return (
    <main id="main" className="animate-fade-in">
      {lastReadChapter && (
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap">
            <div className="hero-inner">
              <div className="hero-book">
                <img
                  className="hero-cover"
                  src={getAssetUrl(lastReadNovel.coverUrl)}
                  alt={`ปก ${lastReadNovel.title}`}
                />
              </div>

              <div className="hero-copy">
                <p className="hero-kicker">{isResume ? 'อ่านค้างไว้' : 'เริ่มอ่านเรื่องนี้'}</p>
                <h1 className="hero-title" id="hero-title">
                  {cleanChapterTitle(lastReadChapter.title)}
                </h1>
                <p className="hero-novel">{lastReadNovel.title}</p>
                <div className="hero-meta">
                  <span>
                    ตอนที่ {lastReadChapter.chapterNumber} จาก {heroNovelChapters.length}
                  </span>
                  {isResume && heroPercent > 0 && <span>อ่านไปแล้ว {heroPercent}%</span>}
                </div>

                {isResume && heroPercent > 0 && (
                  <div className="hero-progress" role="img" aria-label={`ความคืบหน้า ${heroPercent}%`}>
                    <span className="progress-track">
                      <span className="progress-fill" style={{ width: `${heroPercent}%` }} />
                    </span>
                    <span className="progress-label">{heroPercent}%</span>
                  </div>
                )}

                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onSelectChapter(lastReadChapter.id, lastReadChapter.novelId)}
                  >
                    {isResume ? 'อ่านต่อทันที' : 'เปิดตอนแรก'}
                  </button>
                  <button
                    type="button"
                    className="btn-quiet"
                    onClick={() => onOpenNovelDetail(lastReadNovel)}
                  >
                    ดูรายละเอียดเรื่อง
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="wrap">
        <div className="shelf-head">
          <div>
            <h2>ชั้นวางของฉัน</h2>
            <p className="shelf-count">
              {novels.length} เรื่อง · {chapters.length} ตอนพร้อมอ่าน
            </p>
          </div>
        </div>

        <div className="filters" role="group" aria-label="กรองตามหมวด">
          <button
            type="button"
            className="filter"
            aria-pressed={selectedTag === 'all'}
            onClick={() => setSelectedTag('all')}
          >
            ทั้งหมด ({novels.length})
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="filter"
              aria-pressed={selectedTag === tag}
              onClick={() => setSelectedTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="shelf-grid">
          {filteredNovels.map((novel) => {
            const novelChs = chaptersByNovel.get(novel.id) || [];
            const record = readingProgress?.[novel.id];
            const saved = record && novelChs.find((ch) => ch.id === record.chapterId);
            const flag =
              novelChs.length === 0
                ? 'รอแปลง'
                : saved
                  ? `อ่านถึงตอนที่ ${saved.chapterNumber}`
                  : 'พร้อมอ่าน';
            const status =
              novelChs.length === 0
                ? 'ยังไม่มีตอนที่แปลงเข้าสู่ระบบ'
                : saved && record
                  ? `อ่านไปแล้ว ${Math.round(record.scrollPercent)}%`
                  : `ทั้งหมด ${novelChs.length} ตอน`;

            return (
              <div key={novel.id} className="book-cover-wrap-outer">
                <div className="book-cover-wrap">
                  {canEdit && onEditNovel && (
                    <button
                      type="button"
                      className="book-edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditNovel(novel);
                      }}
                      title="แก้ไขข้อมูลเรื่อง"
                      aria-label={`แก้ไขข้อมูล ${novel.title}`}
                    >
                      <Edit3 size={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="book"
                    style={{ width: '100%' }}
                    onClick={() => onOpenNovelDetail(novel)}
                  >
                    <div className="book-cover">
                      <img
                        src={getAssetUrl(novel.coverUrl)}
                        alt={`ปก ${novel.title}`}
                        loading="lazy"
                      />
                      <span className="book-flag">{flag}</span>
                    </div>
                  </button>
                </div>
                <button
                  type="button"
                  className="book"
                  style={{ width: '100%' }}
                  onClick={() => onOpenNovelDetail(novel)}
                >
                  <h3 className="book-title">{novel.title}</h3>
                  <p className="book-author">{novel.author}</p>
                  <p className="book-status">{status}</p>
                </button>
              </div>
            );
          })}

          {filteredNovels.length === 0 && (
            <p className="empty-shelf">ไม่พบเรื่องในหมวดนี้ ลองเลือกหมวดอื่น</p>
          )}
        </div>

        <footer className="site-foot">
          <span>Yomiori 読織 · คลังไลท์โนเวลพร้อมระบุผู้พูดและภาพประกอบ</span>
          <span>
            {novels.length} เรื่อง · {chapters.length} ตอนพร้อมอ่าน
          </span>
        </footer>
      </div>
    </main>
  );
};
