import React from 'react';
import type { SceneBreakBlock } from '../../types';

export const SceneBreakView: React.FC<{ block: SceneBreakBlock }> = ({ block }) => (
  <div className="scene-break" role="separator">
    <span>{block.symbol || '◆'}</span>
  </div>
);
