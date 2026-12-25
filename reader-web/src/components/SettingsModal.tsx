import React from 'react';
import type { ReaderTheme, ReaderFontFamily, AvatarStyle } from '../types';
import { X } from 'lucide-react';
import { useModalA11y } from '../hooks/useModalA11y';
import { READER_FONT_STACKS } from '../hooks/useReaderPreferences';

const THEMES: Array<{ id: ReaderTheme; name: string; hint: string; colors: [string, string, string] }> = [
  { id: 'light', name: 'กระดาษวาชิ', hint: 'Muji Light · กระดาษไม่ฟอกสี', colors: ['#f4efe4', '#24211c', '#a8452f'] },
  { id: 'dark', name: 'ซูมิเข้ม', hint: 'Dark Sumi · ถ่านและหินชนวน', colors: ['#141311', '#eae3d5', '#d97960'] },
  { id: 'sepia', name: 'ฮิโนกิอุ่น', hint: 'Warm Hinoki · ซีดาร์และชาอุ่น', colors: ['#ede2cf', '#2a2117', '#8c5426'] },
];

const FONTS: Array<{ id: ReaderFontFamily; label: string }> = [
  { id: 'serif', label: 'นวนิยาย (Serif)' },
  { id: 'looped', label: 'อ่านสบาย (Looped)' },
  { id: 'plex', label: 'เรียบ (Plex)' },
];

const DIALOGUES: Array<{ id: AvatarStyle; name: string; hint: string }> = [
  { id: 'avatar', name: 'ทาบสีและรูปตัวละคร', hint: 'เห็นสีประจำตัวและรูปย่อ' },
  { id: 'badge', name: 'แถบสีอย่างเดียว', hint: 'ไม่ใช้รูป ประหยัดพื้นที่' },
  { id: 'plain', name: 'ไร้กรอบ', hint: 'ชื่อผู้พูดบาง ๆ เน้นเนื้อหา' },
];

const PREVIEW_TEXT =
  'นักเรียนหญิงสูงโปร่งคนหนึ่งยืนรอสัญญาณไฟจราจรอยู่บนทางไปโรงเรียน มองแค่นั้นก็ยังถือเป็นภาพชินตาที่เห็นได้ทั่วไป';
const PREVIEW_SPEECH = '“เรื่องจริงเหรอเนี่ยที่สะพายคันธนูมาโรงเรียนตอนเช้า...!”';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ReaderTheme;
  setTheme: (t: ReaderTheme) => void;
  fontFamily: ReaderFontFamily;
  setFontFamily: (f: ReaderFontFamily) => void;
  fontSize: number;
  setFontSize: (s: number) => void;
  lineHeight: number;
  setLineHeight: (lh: number) => void;
  avatarStyle: AvatarStyle;
  setAvatarStyle: (as: AvatarStyle) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  theme,
  setTheme,
  fontFamily,
  setFontFamily,
  fontSize,
  setFontSize,
  lineHeight,
  setLineHeight,
  avatarStyle,
  setAvatarStyle,
}) => {
  const dialogProps = useModalA11y(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div className="overlay" onClick={onClose}>
      <aside
        className="sheet"
        {...dialogProps}
        aria-labelledby="settings-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="sheet-head">
          <div>
            <h2 id="settings-title">ตั้งค่าการอ่าน</h2>
            <p>มีผลทันทีกับทุกหน้าและบันทึกในเบราว์เซอร์นี้</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="ปิดการตั้งค่า"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </header>

        <div className="sheet-body">
          <div className="setting-group">
            <span className="setting-label">ธีมสี</span>
            <div className="option-list" role="group" aria-label="ธีมสี">
              {THEMES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="option-row"
                  aria-pressed={theme === item.id}
                  onClick={() => setTheme(item.id)}
                >
                  <span className="swatches" aria-hidden="true">
                    {item.colors.map((color) => (
                      <span key={color} className="swatch" style={{ background: color }} />
                    ))}
                  </span>
                  <span className="option-copy">
                    <span className="option-name">{item.name}</span>
                    <span className="option-hint">{item.hint}</span>
                  </span>
                  <span className="option-check" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div className="setting-group">
            <span className="setting-label">ตัวอักษรเนื้อเรื่อง</span>
            <div className="option-list" role="group" aria-label="ตัวอักษรเนื้อเรื่อง">
              {FONTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="option-row"
                  aria-pressed={fontFamily === item.id}
                  onClick={() => setFontFamily(item.id)}
                >
                  <span className="option-copy">
                    <span className="option-name">{item.label}</span>
                    <span
                      className="option-sample"
                      style={{ fontFamily: READER_FONT_STACKS[item.id] }}
                    >
                      อีกนิดก็ถึงบ้านแล้ว
                    </span>
                  </span>
                  <span className="option-check" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div className="setting-group">
            <div className="range-head">
              <span className="setting-label" style={{ margin: 0 }}>
                ขนาดตัวอักษร
              </span>
              <span className="range-value">{fontSize}px</span>
            </div>
            <input
              type="range"
              min={15}
              max={26}
              step={1}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              aria-label="ขนาดตัวอักษร"
            />
          </div>

          <div className="setting-group">
            <div className="range-head">
              <span className="setting-label" style={{ margin: 0 }}>
                ระยะบรรทัด
              </span>
              <span className="range-value">{lineHeight.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min={1.6}
              max={2.2}
              step={0.1}
              value={lineHeight}
              onChange={(e) => setLineHeight(Number(e.target.value))}
              aria-label="ระยะบรรทัด"
            />
          </div>

          <div className="setting-group">
            <span className="setting-label">รูปแบบบทสนทนา</span>
            <div className="option-list" role="group" aria-label="รูปแบบบทสนทนา">
              {DIALOGUES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="option-row"
                  aria-pressed={avatarStyle === item.id}
                  onClick={() => setAvatarStyle(item.id)}
                >
                  <span className="option-copy">
                    <span className="option-name">{item.name}</span>
                    <span className="option-hint">{item.hint}</span>
                  </span>
                  <span className="option-check" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div className="settings-preview" aria-label="ตัวอย่างการอ่าน">
            <p className="preview-label">ตัวอย่าง</p>
            <p className="preview-text">{PREVIEW_TEXT}</p>
            <div className="speech" style={{ ['--char' as string]: '#7c658a', margin: '12px 0 0' }}>
              <div className="speech-who">
                <span className="dot" aria-hidden="true" />
                <span>นักเรียนหญิง B</span>
                <span className="speech-role">นักเรียนที่เดินผ่าน</span>
              </div>
              <p className="speech-text">{PREVIEW_SPEECH}</p>
            </div>
          </div>
        </div>

        <p className="settings-foot">บันทึกไว้ในเบราว์เซอร์นี้เท่านั้น · Yomiori 読織</p>
      </aside>
    </div>
  );
};
