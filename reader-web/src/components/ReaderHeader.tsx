import { BookOpen, Users, Settings, ChevronLeft, ChevronRight, Moon, Sun, Coffee, Lock, Unlock } from 'lucide-react';
import type { Chapter, ReaderTheme } from '../types';
import { getAssetUrl } from '../utils/assets';

interface ReaderHeaderProps {
  currentChapter: Chapter;
  totalChapters: number;
  onPrevChapter: () => void;
  onNextChapter: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  onOpenToc: () => void;
  onOpenRoster: () => void;
  onOpenSettings: () => void;
  onBackToLibrary: () => void;
  onBackToShelf?: () => void;
  theme: ReaderTheme;
  onToggleTheme: () => void;
  onOpenAdminModal?: () => void;
  isAdminUnlocked?: boolean;
}

export const ReaderHeader: React.FC<ReaderHeaderProps> = ({
  currentChapter,
  totalChapters,
  onPrevChapter,
  onNextChapter,
  hasPrev,
  hasNext,
  onOpenToc,
  onOpenRoster,
  onOpenSettings,
  onBackToLibrary,
  onBackToShelf,
  theme,
  onToggleTheme,
  onOpenAdminModal,
  isAdminUnlocked = false,
}) => {
  return (
    <header className="glass-panel reader-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
        <button
          type="button"
          className="reader-header-btn"
          onClick={onBackToShelf || onBackToLibrary}
          title="กลับสู่ชั้นวางนิยาย (หน้าแรก)"
          aria-label="กลับสู่ชั้นวางนิยาย"
          style={{ padding: '0.35rem 0.5rem' }}
        >
          <img
            src={getAssetUrl('/yomiori-logo.png')}
            alt="Yomiori"
            style={{ width: '24px', height: '24px', borderRadius: '4px', objectFit: 'contain' }}
          />
        </button>

        <button
          type="button"
          className="reader-header-btn"
          onClick={onBackToLibrary}
          title={`กลับสู่หน้าสารบัญเรื่อง ${currentChapter.novelTitle}`}
          aria-label="กลับหน้าเรื่อง"
        >
          <ChevronLeft size={16} />
          <span className="reader-header-label">หน้าเรื่อง</span>
        </button>

        <button
          type="button"
          className="reader-header-btn reader-header-btn--elevated"
          onClick={onOpenToc}
          aria-label="เปิดสารบัญตอน"
        >
          <BookOpen size={16} color="var(--accent-primary)" />
          <span className="reader-header-label">
            สารบัญตอน ({currentChapter.chapterNumber}/{totalChapters})
          </span>
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <button
          type="button"
          className="icon-btn"
          onClick={onPrevChapter}
          disabled={!hasPrev}
          title="ตอนก่อนหน้า (←)"
          aria-label="ตอนก่อนหน้า"
          style={{ opacity: hasPrev ? 1 : 0.4, cursor: hasPrev ? 'pointer' : 'not-allowed' }}
        >
          <ChevronLeft size={18} />
        </button>

        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main)', padding: '0 4px', whiteSpace: 'nowrap' }}>
          ตอนที่ {currentChapter.chapterNumber}
        </span>

        <button
          type="button"
          className="icon-btn"
          onClick={onNextChapter}
          disabled={!hasNext}
          title="ตอนถัดไป (→)"
          aria-label="ตอนถัดไป"
          style={{ opacity: hasNext ? 1 : 0.4, cursor: hasNext ? 'pointer' : 'not-allowed' }}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <button
          type="button"
          className="reader-header-btn"
          onClick={onOpenRoster}
          aria-label="รายชื่อตัวละคร"
        >
          <Users size={16} color="var(--accent-primary)" />
          <span className="reader-header-label">ตัวละคร</span>
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          title="สลับธีมสี"
          aria-label="สลับธีมสี"
        >
          {theme === 'dark' && <Moon size={16} color="var(--accent-primary)" />}
          {theme === 'light' && <Sun size={16} color="#d97706" />}
          {theme === 'sepia' && <Coffee size={16} color="#a16c3b" />}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          title="ตั้งค่าตัวอักษรและหน้าจอ"
          aria-label="ตั้งค่าการอ่าน"
        >
          <Settings size={16} />
        </button>

        {import.meta.env.DEV && (
          <button
            type="button"
            className={`btn-admin ${isAdminUnlocked ? 'btn-admin--unlocked' : ''}`}
            onClick={onOpenAdminModal}
            title={isAdminUnlocked ? 'โหมดแก้ไขเปิดอยู่ (คลิกเพื่อจัดการหรือล็อก)' : 'เปิดโหมดแก้ไข (Admin PIN)'}
          >
            {isAdminUnlocked ? <Unlock size={14} color="#4a8c5c" /> : <Lock size={14} />}
            <span className="reader-header-label">{isAdminUnlocked ? 'แก้ไข: เปิด' : 'แก้ไข'}</span>
          </button>
        )}
      </div>
    </header>
  );
};
