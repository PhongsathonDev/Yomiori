import React from 'react';
import type { SceneBreakBlock } from '../../types';

export const SceneBreakView: React.FC<{ block: SceneBreakBlock }> = ({ block }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2.5rem 0',
      gap: '1rem',
    }}
  >
    <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, transparent, var(--border-medium))' }} />
    <span
      style={{
        color: 'var(--accent-primary)',
        fontSize: '1rem',
        letterSpacing: '0.3em',
        fontWeight: 700,
      }}
    >
      {block.symbol || '◆ ◆ ◆'}
    </span>
    <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, var(--border-medium), transparent)' }} />
  </div>
);
