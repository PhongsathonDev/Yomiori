import React, { useMemo, useState } from 'react';
import type { Chapter, ChapterSummary } from '../types';
import { X, Search, Check } from 'lucide-react';
import { cleanChapterTitle, formatChapterNumber } from './library/helpers';
import { useModalA11y } from '../hooks/useModalA11y';

interface TableOfContentsModalProps {
  chapters: Array<Chapter | ChapterSummary>;
  novelTitle?: string;
  currentChapterId: string;
  readChapterIds?: string[];
  isOpen: boolean;
  onClose: () => void;
  onSelectChapter: (chapterId: string) => void;
}

export const TableOfContentsModal: React.FC<TableOfContentsModalProps> = ({
  chapters,
  novelTitle,
  currentChapterId,
  readChapterIds = [],
  isOpen,
  onClose,
  onSelectChapter,
}) => {
  const [query, setQuery] = useState('');
  const dialogProps = useModalA11y(isOpen, onClose);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const sorted = [...chapters].sort((a, b) => a.chapterNumber - b.chapterNumber);
    if (!needle) return sorted;
    return sorted.filter((ch) => {
      const clean = cleanChapterTitle(ch.title).toLowerCase();
      return (
        clean.includes(needle) ||
        ch.title.toLowerCase().includes(needle) ||
        String(ch.chapterNumber).includes(needle)
      );
    });
  }, [chapters, query]);

  if (!isOpen) return null;

  return (
    <div className="overlay overlay-center" onClick={onClose}>
      <section
        className="index-sheet"
        {...dialogProps}
        aria-labelledby="index-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="index-head">
          <div>
            <h2 id="index-title">สารบัญ</h2>
            {novelTitle && <p>{novelTitle}</p>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="text-tag">{chapters.length} ตอน</span>
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="ปิดสารบัญ"
            >
              <X size={18} strokeWidth={1.6} />
            </button>
          </div>
        </header>

        <div className="index-body">
          <div className="index-tools">
            <label className="search-field">
              <span className="sr-only">ค้นหาตอน</span>
              <Search size={15} strokeWidth={1.7} />
              <input
                type="search"
                placeholder="ค้นหาตอนในเรื่องนี้"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="off"
              />
            </label>
            <span className="block-note">กด Esc เพื่อปิด</span>
          </div>

          {filtered.length === 0 ? (
            <p className="contents-empty">ไม่พบตอนที่ตรงกับ “{query}”</p>
          ) : (
            <div className="index-grid">
              {filtered.map((ch) => {
                const isCurrent = ch.id === currentChapterId;
                const isRead = readChapterIds.includes(ch.id);

                return (
                  <button
                    key={ch.id}
                    type="button"
                    className="chapter-row"
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={() => {
                      onSelectChapter(ch.id);
                      onClose();
                    }}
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
        </div>
      </section>
    </div>
  );
};
