import React, { useState } from 'react';
import type { Character } from '../types';
import { X, Camera, User, Edit2 } from 'lucide-react';
import { getAssetUrl } from '../utils/assets';
import { uploadCharacterImage, saveCharacters, isDevEnvironment } from '../services/localApi';
import { useModalA11y } from '../hooks/useModalA11y';
import { CharacterInfoEditor } from './character-detail/CharacterInfoEditor';
import { CharacterImageEditor } from './character-detail/CharacterImageEditor';

interface CharacterDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  character: Character | null;
  novelId: string;
  onCharacterUpdated?: (updatedChar: Character) => void;
}

export const CharacterDetailModal: React.FC<CharacterDetailModalProps> = ({
  isOpen,
  onClose,
  character,
  novelId,
  onCharacterUpdated,
}) => {
  if (!isOpen || !character) return null;
  const resetKey = `${novelId}:${character.id}:${character.name}:${character.avatarUrl ?? ''}:${character.color}`;
  return (
    <CharacterDetailModalContent
      key={resetKey}
      onClose={onClose}
      character={character}
      novelId={novelId}
      onCharacterUpdated={onCharacterUpdated}
    />
  );
};

const CharacterDetailModalContent: React.FC<{
  onClose: () => void;
  character: Character;
  novelId: string;
  onCharacterUpdated?: (updatedChar: Character) => void;
}> = ({ onClose, character, novelId, onCharacterUpdated }) => {
  const dialogProps = useModalA11y(true, onClose);
  const [isEditingImage, setIsEditingImage] = useState(false);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [activeTab, setActiveTab] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState('');
  const [previewData, setPreviewData] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ success: boolean; msg: string } | null>(null);

  const [nameInput, setNameInput] = useState(character.name || '');
  const [roleInput, setRoleInput] = useState(character.role || '');
  const [colorInput, setColorInput] = useState(character.color || '#b84a39');
  const [descInput, setDescInput] = useState(character.description || '');

  const color = character.color || 'var(--accent-primary)';
  const avatarSrc = character.avatarUrl ? getAssetUrl(character.avatarUrl) : null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSaveStatus({ success: false, msg: 'กรุณาเลือกไฟล์รูปภาพ (PNG, JPG, WebP)' });
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreviewData(event.target?.result as string);
      setSaveStatus(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveUpload = async () => {
    if (!previewData) return;
    setIsSaving(true);
    setSaveStatus(null);
    try {
      const savedUrl = await uploadCharacterImage(novelId, character.id, previewData);
      if (savedUrl) {
        onCharacterUpdated?.({ ...character, avatarUrl: savedUrl });
        setSaveStatus({ success: true, msg: 'บันทึกรูปภาพลงดิสก์สำเร็จ!' });
        setTimeout(() => {
          setIsEditingImage(false);
          setPreviewData(null);
          setSaveStatus(null);
        }, 800);
      } else {
        setSaveStatus({ success: false, msg: 'ไม่สามารถบันทึกไฟล์ได้ กรุณาลองใหม่อีกครั้ง' });
      }
    } catch {
      setSaveStatus({ success: false, msg: 'เกิดข้อผิดพลาดในการบันทึก' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveUrl = async () => {
    if (!urlInput.trim()) return;
    setIsSaving(true);
    setSaveStatus(null);
    try {
      const updated: Character = { ...character, avatarUrl: urlInput.trim() };
      const res = await saveCharacters(novelId, [updated]);
      if (res) {
        onCharacterUpdated?.(updated);
        setSaveStatus({ success: true, msg: 'บันทึก URL รูปภาพสำเร็จ!' });
        setTimeout(() => {
          setIsEditingImage(false);
          setUrlInput('');
          setSaveStatus(null);
        }, 800);
      } else {
        setSaveStatus({ success: false, msg: 'ไม่สามารถอัปเดตข้อมูลได้' });
      }
    } catch {
      setSaveStatus({ success: false, msg: 'เกิดข้อผิดพลาดในการบันทึก' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveFullInfo = async () => {
    if (!nameInput.trim()) return;
    setIsSaving(true);
    setSaveStatus(null);
    try {
      const updated: Character = {
        ...character,
        name: nameInput.trim(),
        role: roleInput.trim() || character.role || 'ตัวละคร',
        color: colorInput.trim() || character.color,
        description: descInput.trim() || undefined,
      };
      const res = await saveCharacters(novelId, [updated]);
      if (res) {
        onCharacterUpdated?.(updated);
        setSaveStatus({ success: true, msg: 'บันทึกข้อมูลตัวละครลง characters.json สำเร็จ!' });
        setTimeout(() => {
          setIsEditingInfo(false);
          setSaveStatus(null);
        }, 800);
      } else {
        setSaveStatus({ success: false, msg: 'ไม่สามารถบันทึกข้อมูลได้' });
      }
    } catch {
      setSaveStatus({ success: false, msg: 'เกิดข้อผิดพลาดในการบันทึก' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.78)',
        backdropFilter: 'blur(12px)',
        zIndex: 300,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
      }}
      onClick={onClose}
    >
      <div
        className="animate-slide-up"
        {...dialogProps}
        aria-label={`ข้อมูลตัวละคร ${character.name}`}
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-medium)',
          borderRadius: 'var(--radius-lg)',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: 'var(--shadow-elevated)',
          position: 'relative',
          ['--char-color' as string]: color,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ height: '8px', background: `linear-gradient(90deg, ${color}, ${color}80, transparent)` }} />

        <button type="button" className="char-modal-close-btn" onClick={onClose} aria-label="ปิดหน้าต่าง">
          <X size={16} />
        </button>

        <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="char-detail-grid" style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '1.75rem', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
              <div
                style={{
                  width: '100%',
                  aspectRatio: '1 / 1.15',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-surface-elevated)',
                  border: `2px solid ${color}40`,
                  boxShadow: `0 4px 18px ${color}20`,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {avatarSrc ? (
                  <img src={avatarSrc} alt={character.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color, padding: '1rem', textAlign: 'center' }}>
                    <div
                      style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '50%',
                        backgroundColor: `${color}18`,
                        border: `1.5px solid ${color}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <User size={28} />
                    </div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>ยังไม่มีภาพประกอบ</span>
                  </div>
                )}
              </div>

              {isDevEnvironment && (
                <button
                  type="button"
                  onClick={() => setIsEditingImage(!isEditingImage)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    width: '100%',
                    padding: '7px 12px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: isEditingImage ? 'var(--accent-primary)' : 'var(--bg-surface-elevated)',
                    color: isEditingImage ? '#fff' : 'var(--text-main)',
                    border: `1px solid ${isEditingImage ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                  }}
                >
                  <Camera size={14} />
                  <span>{character.avatarUrl ? 'เปลี่ยนรูปภาพ' : '+ เพิ่มรูปภาพ'}</span>
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {!isEditingInfo ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', paddingRight: '2rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: color, boxShadow: `0 0 8px ${color}`, display: 'inline-block' }} />
                        <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.01em' }}>
                          {character.name}
                        </h2>
                      </div>
                      {character.role && (
                        <span
                          style={{
                            display: 'inline-block',
                            fontSize: '0.76rem',
                            padding: '2px 10px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: `${color}18`,
                            color,
                            fontWeight: 600,
                            border: `1px solid ${color}35`,
                            marginTop: '4px',
                          }}
                        >
                          {character.role}
                        </span>
                      )}
                    </div>

                    {isDevEnvironment && (
                      <button type="button" className="char-edit-trigger-btn" onClick={() => setIsEditingInfo(true)}>
                        <Edit2 size={13} />
                        <span>แก้ไขข้อมูล</span>
                      </button>
                    )}
                  </div>

                  <div style={{ padding: '1rem 1.15rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-surface-elevated)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                      ประวัติ / บทบาทในเรื่อง
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.65, whiteSpace: 'pre-line' }}>
                      {character.description || 'ยังไม่มีคำอธิบายบทบาทตัวละคร'}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.76rem', color: 'var(--text-faint)' }}>
                    <span>สีประจำตัว:</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontFamily: 'monospace', fontWeight: 600, color }}>
                      <span style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: color }} />
                      {color}
                    </span>
                  </div>
                </>
              ) : (
                <CharacterInfoEditor
                  nameInput={nameInput}
                  roleInput={roleInput}
                  colorInput={colorInput}
                  descInput={descInput}
                  isSaving={isSaving}
                  onNameChange={setNameInput}
                  onRoleChange={setRoleInput}
                  onColorChange={setColorInput}
                  onDescChange={setDescInput}
                  onCancel={() => setIsEditingInfo(false)}
                  onSave={() => { void handleSaveFullInfo(); }}
                />
              )}
            </div>
          </div>

          {isDevEnvironment && isEditingImage && (
            <CharacterImageEditor
              color={color}
              activeTab={activeTab}
              previewData={previewData}
              urlInput={urlInput}
              isSaving={isSaving}
              saveStatus={saveStatus}
              onTabChange={(tab) => { setActiveTab(tab); setSaveStatus(null); }}
              onFileChange={handleFileChange}
              onUrlChange={setUrlInput}
              onSaveUpload={() => { void handleSaveUpload(); }}
              onSaveUrl={() => { void handleSaveUrl(); }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
