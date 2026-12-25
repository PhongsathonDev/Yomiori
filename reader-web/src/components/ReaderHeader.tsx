import { List, Users, Settings, ChevronLeft, Moon, Sun, Coffee, Lock, Unlock } from 'lucide-react';
import type { Chapter, ReaderTheme } from '../types';
import { getAssetUrl } from '../utils/assets';

const THEME_LABELS: Record<ReaderTheme, string> = {
  light: 'กระดาษวาชิ',
  dark: 'ซูมิเข้ม',
  sepia: 'ฮิโนกิอุ่น',
};

interface ReaderHeaderProps {
  currentChapter: Chapter;
  totalChapters: number;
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
    <header className="reader-head">
      <div className="wrap reader-head-inner">
        <div className="reader-left">
          <a
            className="brand"
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              (onBackToShelf || onBackToLibrary)();
            }}
            aria-label="Yomiori 読織 · กลับชั้นวาง"
          >
            <img src={getAssetUrl('/yomiori-logo.png')} alt="" />
            <span className="brand-name">
              Yomiori <span className="brand-jp">読織</span>
            </span>
          </a>

          <button
            type="button"
            className="icon-btn"
            onClick={onBackToLibrary}
            aria-label="กลับหน้าเรื่อง"
            title={`กลับหน้าเรื่อง ${currentChapter.novelTitle}`}
          >
            <ChevronLeft size={18} strokeWidth={1.7} />
          </button>
        </div>

        <div className="chapter-mid">
          <span>ตอนที่ {currentChapter.chapterNumber}</span>
          <span className="sep" aria-hidden="true" />
          <span>{totalChapters} ตอน</span>
        </div>

        <div className="reader-right">
          <button
            type="button"
            className="icon-btn has-label"
            onClick={onOpenToc}
            aria-label="เปิดสารบัญตอน"
          >
            <List size={16} strokeWidth={1.6} />
            <span>สารบัญ</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenRoster}
            title="รายชื่อตัวละคร"
            aria-label="รายชื่อตัวละคร"
          >
            <Users size={18} strokeWidth={1.6} />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            title={`สลับธีมสี (${THEME_LABELS[theme]})`}
            aria-label={`สลับธีมสี ตอนนี้คือ ${THEME_LABELS[theme]}`}
          >
            {theme === 'dark' && <Moon size={18} strokeWidth={1.6} />}
            {theme === 'light' && <Sun size={18} strokeWidth={1.6} />}
            {theme === 'sepia' && <Coffee size={18} strokeWidth={1.6} />}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            title="ตั้งค่าการอ่าน"
            aria-label="ตั้งค่าการอ่าน"
          >
            <Settings size={18} strokeWidth={1.6} />
          </button>

          {import.meta.env.DEV && onOpenAdminModal && (
            <button
              type="button"
              className={`btn-admin ${isAdminUnlocked ? 'btn-admin--unlocked' : ''}`}
              onClick={onOpenAdminModal}
              title={isAdminUnlocked ? 'โหมดแก้ไขเปิดอยู่ (คลิกเพื่อจัดการหรือล็อก)' : 'เปิดโหมดแก้ไข (Admin PIN)'}
            >
              {isAdminUnlocked ? <Unlock size={14} /> : <Lock size={14} />}
              <span>{isAdminUnlocked ? 'แก้ไข: เปิด' : 'แก้ไข'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
