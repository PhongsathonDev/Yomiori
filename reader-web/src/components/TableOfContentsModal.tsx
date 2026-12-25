import React from 'react';
import type { Chapter, ChapterSummary } from '../types';
import { BookOpen, X, ChevronRight, CheckCircle2, Check } from 'lucide-react';
import { getChapterDialogueCount } from './library/helpers';
import { useModalA11y } from '../hooks/useModalA11y';

interface TableOfContentsModalProps {
  chapters: Array<Chapter | ChapterSummary>;
  currentChapterId: string;
  readChapterIds?: string[];
  isOpen: boolean;
  onClose: () => void;
  onSelectChapter: (chapterId: string) => void;
}

export const TableOfContentsModal: React.FC<TableOfContentsModalProps> = ({
  chapters,
  currentChapterId,
  readChapterIds = [],
  isOpen,
  onClose,
  onSelectChapter,
}) => {
  const dialogProps = useModalA11y(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content animate-slide-up"
        {...dialogProps}
        aria-label="สารบัญรายชื่อตอน"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1.25rem 1.75rem',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}
            >
              <BookOpen size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
                สารบัญรายชื่อตอน
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                ทั้งหมด {chapters.length} ตอนที่พร้อมอ่านในระบบ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดสารบัญ"
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '6px' }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '1rem 1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {chapters.map((ch) => {
            const isCurrent = ch.id === currentChapterId;
            const isRead = readChapterIds.includes(ch.id);
            const dialogueCount = getChapterDialogueCount(ch);
            const blockCount = 'blocks' in ch ? ch.blocks.length : null;

            return (
              <button
                key={ch.id}
                type="button"
                className={`toc-item-btn ${isCurrent ? 'toc-item-btn--current' : ''}`}
                onClick={() => {
                  onSelectChapter(ch.id);
                  onClose();
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: isCurrent ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: isCurrent ? '#fff' : 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      flexShrink: 0,
                    }}
                  >
                    {ch.chapterNumber}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h3
                      style={{
                        fontSize: '0.95rem',
                        fontWeight: isCurrent ? 700 : 500,
                        color: isCurrent ? 'var(--accent-primary)' : 'var(--text-main)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span>{ch.title}</span>
                      {isRead && <Check size={14} color="#4a8c5c" aria-label="อ่านแล้ว" />}
                    </h3>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)', marginTop: '2px' }}>
                      บทสนทนา {dialogueCount} บรรทัด{blockCount !== null ? ` · รวม ${blockCount} บล็อก` : ''}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: isCurrent ? 'var(--accent-primary)' : 'var(--text-faint)', flexShrink: 0 }}>
                  {isCurrent ? <CheckCircle2 size={18} /> : <ChevronRight size={18} />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
