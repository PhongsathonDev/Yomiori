import React, { useMemo, useState } from 'react';
import type { Character, IllustrationItem, Novel } from '../../types';
import type { NovelReadingProgress } from '../../services/storage';
import { getAssetUrl } from '../../utils/assets';
import { ChevronLeft, Search, Edit3, Check } from 'lucide-react';
import { cleanChapterTitle, formatChapterNumber, type ChapterLike } from './helpers';
import type { LightboxImage } from '../ImageLightboxModal';

interface NovelDetailViewProps {
  currentNovel: Novel;
  novelChapters: ChapterLike[];
  novelCharacters: Character[];
  illustrations?: IllustrationItem[];
  readingProgress?: NovelReadingProgress;
  readChapterIds?: string[];
  firstStoryChapter?: ChapterLike;
  lastReadChapter?: ChapterLike;
  lastReadChapterId: string;
  canEdit: boolean;
  onBackToShelf: () => void;
  onSelectChapter: (chapterId: string, novelId?: string) => void;
  onOpenRoster: () => void;
  onOpenCharacterDetail?: (character: Character) => void;
  onEditNovel?: (novel: Novel) => void;
  onOpenLightbox?: (image: LightboxImage) => void;
}

export const NovelDetailView: React.FC<NovelDetailViewProps> = ({
  currentNovel,
  novelChapters,
  novelCharacters,
  illustrations = [],
  readingProgress,
  readChapterIds = [],
  firstStoryChapter,
  lastReadChapter,
  lastReadChapterId,
  canEdit,
  onBackToShelf,
  onSelectChapter,
  onOpenRoster,
  onOpenCharacterDetail,
  onEditNovel,
  onOpenLightbox,
}) => {
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [searchQuery, setSearchQuery] = useState('');

  const activeSavedChapter =
    readingProgress && novelChapters.find((ch) => ch.id === readingProgress.chapterId);
  const isResume = Boolean(activeSavedChapter);
  const primaryChapter = activeSavedChapter || firstStoryChapter || lastReadChapter;

  const filteredChapters = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    const sorted = [...novelChapters].sort((a, b) =>
      sortOrder === 'asc' ? a.chapterNumber - b.chapterNumber : b.chapterNumber - a.chapterNumber
    );
    if (!needle) return sorted;
    return sorted.filter((ch) => {
      const clean = cleanChapterTitle(ch.title).toLowerCase();
      return (
        clean.includes(needle) ||
        ch.title.toLowerCase().includes(needle) ||
        String(ch.chapterNumber).includes(needle)
      );
    });
  }, [novelChapters, searchQuery, sortOrder]);

  const handleScrollToContents = () => {
    const contents = document.getElementById('contents');
    if (contents) contents.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main id="main" className="wrap animate-fade-in">
      <a
        className="backlink"
        href="#/"
        onClick={(e) => {
          e.preventDefault();
          onBackToShelf();
        }}
      >
        <ChevronLeft size={16} strokeWidth={1.7} />
        <span>กลับชั้นวาง</span>
      </a>

      <article className="spread">
        <div className="spread-cover">
          <img src={getAssetUrl(currentNovel.coverUrl)} alt={`ปก ${currentNovel.title}`} />
        </div>

        <div className="meta-block">
          <div className="tags">
            {currentNovel.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>

          <h1 className="meta-title">{currentNovel.title}</h1>
          {currentNovel.originalTitle && (
            <p className="meta-original">{currentNovel.originalTitle}</p>
          )}
          <p className="meta-byline">
            โดย {currentNovel.author}
            {currentNovel.artist ? ` · ภาพประกอบ ${currentNovel.artist}` : ''}
          </p>

          <div className="meta-actions">
            {novelChapters.length > 0 && primaryChapter ? (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onSelectChapter(primaryChapter.id, currentNovel.id)}
                >
                  {isResume
                    ? `อ่านต่อตอนที่ ${primaryChapter.chapterNumber}`
                    : `เริ่มอ่านตอนที่ ${firstStoryChapter?.chapterNumber ?? primaryChapter.chapterNumber}`}
                </button>

                {isResume && firstStoryChapter && primaryChapter.id !== firstStoryChapter.id && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => onSelectChapter(firstStoryChapter.id, currentNovel.id)}
                  >
                    เริ่มอ่านตอนที่ 1
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleScrollToContents}
                >
                  ดูสารบัญ {novelChapters.length} ตอน
                </button>
              </>
            ) : (
              <span className="btn btn-ghost" aria-disabled="true">
                กำลังรอแปลงตอนเข้าสู่ระบบ
              </span>
            )}

            {canEdit && onEditNovel && (
              <button
                type="button"
                className="btn-quiet"
                onClick={() => onEditNovel(currentNovel)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <Edit3 size={14} />
                <span>แก้ไขข้อมูลเรื่อง</span>
              </button>
            )}
          </div>
        </div>
      </article>

      <section className="detail-info" aria-labelledby="synopsis-title">
        <div className="detail-synopsis">
          <h2 id="synopsis-title">เรื่องย่อ</h2>
          <p className="synopsis">{currentNovel.synopsis}</p>
        </div>

        <div className="detail-facts">
          <h2>ข้อมูลหนังสือ</h2>
          <dl className="colophon">
            <div className="colophon-row">
              <dt>ผู้แต่ง</dt>
              <dd>{currentNovel.author}</dd>
            </div>
            {currentNovel.artist && (
              <div className="colophon-row">
                <dt>ภาพประกอบ</dt>
                <dd>{currentNovel.artist}</dd>
              </div>
            )}
            {currentNovel.translator && (
              <div className="colophon-row">
                <dt>ผู้แปล</dt>
                <dd>{currentNovel.translator}</dd>
              </div>
            )}
            {currentNovel.translationSource && (
              <div className="colophon-row">
                <dt>แหล่งแปลไทย</dt>
                <dd>
                  <a
                    href={currentNovel.translationSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {currentNovel.translationSource.name}
                  </a>
                </dd>
              </div>
            )}
            <div className="colophon-row">
              <dt>ตอนในระบบ</dt>
              <dd>
                {novelChapters.length} ตอน จากต้นฉบับ {currentNovel.totalOriginalChapters} ตอน
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {novelCharacters.length > 0 && (
        <section className="cast-block" aria-labelledby="cast-title">
          <div className="block-head">
            <h2 id="cast-title">ตัวละครในเรื่อง</h2>
            <button type="button" className="btn-quiet" onClick={onOpenRoster}>
              ดูรายชื่อทั้งหมด ({novelCharacters.length})
            </button>
          </div>
          <div className="cast-row">
            {novelCharacters.map((char) => (
              <button
                key={char.id}
                type="button"
                className="cast"
                style={{ ['--char' as string]: char.color || '#8a6a47' }}
                title={`คลิกเพื่อดูข้อมูลและรูปตัวละคร ${char.name}`}
                onClick={() => (onOpenCharacterDetail ? onOpenCharacterDetail(char) : onOpenRoster())}
              >
                {char.avatarUrl ? (
                  <img src={getAssetUrl(char.avatarUrl)} alt={char.name} loading="lazy" />
                ) : (
                  <span className="cast-initial" aria-hidden="true">
                    {char.name.charAt(0)}
                  </span>
                )}
                <span className="cast-name">{char.name}</span>
                <span className="cast-role">{char.role}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {illustrations.length > 0 && (
        <section className="cast-block" aria-labelledby="gallery-title">
          <div className="block-head">
            <h2 id="gallery-title">ภาพจากเรื่อง</h2>
            <span className="block-note">{illustrations.length} ภาพ · คลิกเพื่อขยาย</span>
          </div>
          <div className="gallery-grid">
            {illustrations.map((item) => {
              const url = getAssetUrl(`data/novels/${currentNovel.id}/illustrations/${item.filename}`);
              return (
                <button
                  key={item.id}
                  type="button"
                  className="gallery-card"
                  onClick={() => onOpenLightbox?.({ url, title: item.title, caption: item.caption })}
                >
                  <div className="gallery-card-frame">
                    <img src={url} alt={item.title} loading="lazy" />
                  </div>
                  <p className="gallery-caption">{item.title}</p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="contents-block" id="contents" aria-labelledby="contents-title">
        <div className="block-head">
          <h2 id="contents-title">
            สารบัญ <span className="block-note">{novelChapters.length} ตอน</span>
          </h2>
          {novelChapters.length > 0 && (
            <div className="toc-tools">
              <label className="search-field">
                <span className="sr-only">ค้นหาตอน</span>
                <Search size={15} strokeWidth={1.7} />
                <input
                  type="search"
                  placeholder="ค้นหาตอน"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoComplete="off"
                />
              </label>
              <button
                type="button"
                className="sort-btn"
                onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
                aria-label="สลับลำดับตอน"
              >
                {sortOrder === 'asc' ? 'ตอนแรกสุดก่อน' : 'ตอนล่าสุดก่อน'}
              </button>
            </div>
          )}
        </div>

        {novelChapters.length === 0 ? (
          <p className="contents-empty">กำลังรอแปลงตอนเข้าสู่ระบบ</p>
        ) : filteredChapters.length === 0 ? (
          <p className="contents-empty">ไม่พบตอนที่ตรงกับ “{searchQuery}”</p>
        ) : (
          <div className="toc-list">
            {filteredChapters.map((ch) => {
              const isCurrent = (activeSavedChapter?.id ?? lastReadChapterId) === ch.id;
              const isRead = readChapterIds.includes(ch.id);

              return (
                <button
                  key={ch.id}
                  type="button"
                  className="chapter-row"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => onSelectChapter(ch.id, currentNovel.id)}
                >
                  <span className="chapter-no">{formatChapterNumber(ch.chapterNumber)}</span>
                  <span>
                    <span className="chapter-title">{cleanChapterTitle(ch.title)}</span>
                    {(isCurrent || isRead) && (
                      <span className="chapter-row-meta">
                        {isCurrent && <span className="flag-current">อ่านล่าสุด</span>}
                        {isRead && (
                          <span className="flag-read">
                            <Check size={11} /> อ่านแล้ว
                          </span>
                        )}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <footer className="site-foot">
        <span>Yomiori 読織 · {currentNovel.title}</span>
        <span>
          พร้อมอ่าน {novelChapters.length} จาก {currentNovel.totalOriginalChapters} ตอน
        </span>
      </footer>
    </main>
  );
};
