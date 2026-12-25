import React, { useRef } from 'react';
import { AlertCircle, Check, Link, Sparkles, Upload } from 'lucide-react';

interface CharacterImageEditorProps {
  color: string;
  activeTab: 'upload' | 'url';
  previewData: string | null;
  urlInput: string;
  isSaving: boolean;
  saveStatus: { success: boolean; msg: string } | null;
  onTabChange: (tab: 'upload' | 'url') => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUrlChange: (val: string) => void;
  onSaveUpload: () => void;
  onSaveUrl: () => void;
}

export const CharacterImageEditor: React.FC<CharacterImageEditorProps> = ({
  color,
  activeTab,
  previewData,
  urlInput,
  isSaving,
  saveStatus,
  onTabChange,
  onFileChange,
  onUrlChange,
  onSaveUpload,
  onSaveUrl,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className="animate-slide-up"
      style={{
        borderTop: '1px solid var(--border-subtle)',
        paddingTop: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles size={16} color="var(--accent-primary)" />
          <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
            แก้ไขรูปภาพตัวละคร (Local Dev Mode)
          </span>
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            onClick={() => onTabChange('upload')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: activeTab === 'upload' ? 'var(--bg-app)' : 'transparent',
              color: activeTab === 'upload' ? 'var(--accent-primary)' : 'var(--text-muted)',
              fontWeight: activeTab === 'upload' ? 700 : 500,
              cursor: 'pointer',
              fontSize: '0.75rem',
            }}
          >
            <Upload size={13} />
            <span>อัปโหลดไฟล์</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('url')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: activeTab === 'url' ? 'var(--bg-app)' : 'transparent',
              color: activeTab === 'url' ? 'var(--accent-primary)' : 'var(--text-muted)',
              fontWeight: activeTab === 'url' ? 700 : 500,
              cursor: 'pointer',
              fontSize: '0.75rem',
            }}
          >
            <Link size={13} />
            <span>ระบุ URL</span>
          </button>
        </div>
      </div>

      {activeTab === 'upload' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <input type="file" ref={fileInputRef} accept="image/*" onChange={onFileChange} style={{ display: 'none' }} />

          <div
            className="char-upload-dropzone"
            style={{ ['--char-color' as string]: color }}
            onClick={() => fileInputRef.current?.click()}
          >
            {previewData ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
                <img
                  src={previewData}
                  alt="Preview"
                  style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-sm)', objectFit: 'cover', border: `1.5px solid ${color}` }}
                />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    เลือกรูปภาพแล้ว พร้อมบันทึก
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>
                    คลิกเพื่อเปลี่ยนรูปภาพอื่น
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <Upload size={22} color="var(--text-muted)" />
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  คลิกเพื่อเลือกไฟล์รูปภาพจากเครื่อง
                </span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>
                  รองรับ PNG, JPG, WebP (ระบบจะเซฟลง public/illustrations/ อัตโนมัติ)
                </span>
              </div>
            )}
          </div>

          {previewData && (
            <button
              type="button"
              onClick={onSaveUpload}
              disabled={isSaving}
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--accent-primary)',
                color: '#fff',
                border: 'none',
                cursor: isSaving ? 'not-allowed' : 'pointer',
                fontSize: '0.82rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              {isSaving ? (
                'กำลังบันทึกไฟล์...'
              ) : (
                <>
                  <Check size={14} /> บันทึกและแทนที่รูปตัวละคร
                </>
              )}
            </button>
          )}
        </div>
      )}

      {activeTab === 'url' && (
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="เช่น /illustrations/new_char.webp หรือ https://..."
            value={urlInput}
            onChange={(e) => onUrlChange(e.target.value)}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-medium)',
              backgroundColor: 'var(--bg-app)',
              color: 'var(--text-main)',
              fontSize: '0.82rem',
            }}
          />
          <button
            type="button"
            onClick={onSaveUrl}
            disabled={isSaving || !urlInput.trim()}
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--accent-primary)',
              color: '#fff',
              border: 'none',
              cursor: isSaving || !urlInput.trim() ? 'not-allowed' : 'pointer',
              fontSize: '0.82rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            {isSaving ? (
              'กำลังบันทึก...'
            ) : (
              <>
                <Check size={14} /> บันทึก
              </>
            )}
          </button>
        </div>
      )}

      {saveStatus && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.78rem',
            color: saveStatus.success ? '#15803d' : '#b91c1c',
            fontWeight: 600,
          }}
        >
          {saveStatus.success ? <Check size={14} /> : <AlertCircle size={14} />}
          <span>{saveStatus.msg}</span>
        </div>
      )}
    </div>
  );
};
