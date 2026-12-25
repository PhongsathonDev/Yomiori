import React from 'react';
import { Check } from 'lucide-react';

interface CharacterInfoEditorProps {
  nameInput: string;
  roleInput: string;
  colorInput: string;
  descInput: string;
  isSaving: boolean;
  onNameChange: (val: string) => void;
  onRoleChange: (val: string) => void;
  onColorChange: (val: string) => void;
  onDescChange: (val: string) => void;
  onCancel: () => void;
  onSave: () => void;
}

export const CharacterInfoEditor: React.FC<CharacterInfoEditorProps> = ({
  nameInput,
  roleInput,
  colorInput,
  descInput,
  isSaving,
  onNameChange,
  onRoleChange,
  onColorChange,
  onDescChange,
  onCancel,
  onSave,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
        แก้ไขข้อมูลตัวละคร (Local Dev)
      </span>
      <button
        type="button"
        onClick={onCancel}
        style={{ border: 'none', background: 'transparent', color: 'var(--text-faint)', cursor: 'pointer', fontSize: '0.75rem' }}
      >
        ยกเลิก
      </button>
    </div>

    <div>
      <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '3px' }}>
        ชื่อตัวละคร
      </label>
      <input
        type="text"
        value={nameInput}
        onChange={(e) => onNameChange(e.target.value)}
        style={{
          width: '100%',
          padding: '6px 10px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-medium)',
          backgroundColor: 'var(--bg-app)',
          color: 'var(--text-main)',
          fontSize: '0.85rem',
        }}
      />
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: '0.75rem' }}>
      <div>
        <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '3px' }}>
          บทบาท (Role)
        </label>
        <input
          type="text"
          value={roleInput}
          onChange={(e) => onRoleChange(e.target.value)}
          placeholder="เช่น ตัวเอก, ประธานชมรม"
          style={{
            width: '100%',
            padding: '6px 10px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-medium)',
            backgroundColor: 'var(--bg-app)',
            color: 'var(--text-main)',
            fontSize: '0.85rem',
          }}
        />
      </div>

      <div>
        <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '3px' }}>
          สีประจำตัว
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <input
            type="color"
            value={colorInput}
            onChange={(e) => onColorChange(e.target.value)}
            style={{ width: '32px', height: '32px', padding: '1px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-medium)', cursor: 'pointer' }}
          />
          <input
            type="text"
            value={colorInput}
            onChange={(e) => onColorChange(e.target.value)}
            style={{
              width: '100%',
              padding: '6px 8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-medium)',
              backgroundColor: 'var(--bg-app)',
              color: 'var(--text-main)',
              fontSize: '0.8rem',
              fontFamily: 'monospace',
            }}
          />
        </div>
      </div>
    </div>

    <div>
      <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '3px' }}>
        ประวัติ / บทบาทในเรื่อง
      </label>
      <textarea
        rows={3}
        value={descInput}
        onChange={(e) => onDescChange(e.target.value)}
        placeholder="คำอธิบายตัวละคร..."
        style={{
          width: '100%',
          padding: '6px 10px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-medium)',
          backgroundColor: 'var(--bg-app)',
          color: 'var(--text-main)',
          fontSize: '0.85rem',
          resize: 'vertical',
        }}
      />
    </div>

    <button
      type="button"
      onClick={onSave}
      disabled={isSaving || !nameInput.trim()}
      style={{
        padding: '8px 14px',
        borderRadius: 'var(--radius-sm)',
        backgroundColor: 'var(--accent-primary)',
        color: '#fff',
        border: 'none',
        cursor: isSaving || !nameInput.trim() ? 'not-allowed' : 'pointer',
        fontSize: '0.82rem',
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
      }}
    >
      {isSaving ? (
        'กำลังบันทึกลงดิสก์...'
      ) : (
        <>
          <Check size={14} /> บันทึกข้อมูลตัวละคร
        </>
      )}
    </button>
  </div>
);
