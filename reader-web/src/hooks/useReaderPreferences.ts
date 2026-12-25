import { useState, useEffect, useCallback } from 'react';
import type { AvatarStyle, ReaderFontFamily, ReaderTheme } from '../types';
import {
  loadAvatarStyle,
  loadFontFamily,
  loadFontSize,
  loadLineHeight,
  loadTheme,
  saveAvatarStyle,
  saveFontFamily,
  saveFontSize,
  saveLineHeight,
  saveTheme,
} from '../services/storage';

export const READER_FONT_STACKS: Record<ReaderFontFamily, string> = {
  serif: "'Noto Serif Thai', 'Noto Serif', serif",
  looped: "'IBM Plex Sans Thai Looped', 'IBM Plex Sans Thai', sans-serif",
  plex: "'IBM Plex Sans Thai', 'IBM Plex Sans Thai Looped', sans-serif",
};

export function useReaderPreferences() {
  const [theme, setTheme] = useState<ReaderTheme>(loadTheme);
  const [fontFamily, setFontFamily] = useState<ReaderFontFamily>(loadFontFamily);
  const [fontSize, setFontSize] = useState<number>(loadFontSize);
  const [lineHeight, setLineHeight] = useState<number>(loadLineHeight);
  const [avatarStyle, setAvatarStyleState] = useState<AvatarStyle>(loadAvatarStyle);

  useEffect(() => {
    saveTheme(theme);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = theme;
    }
  }, [theme]);

  useEffect(() => {
    saveFontFamily(fontFamily);
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--reader-font', READER_FONT_STACKS[fontFamily]);
    }
  }, [fontFamily]);

  useEffect(() => {
    saveFontSize(fontSize);
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--reader-size', `${fontSize}px`);
    }
  }, [fontSize]);

  useEffect(() => {
    saveLineHeight(lineHeight);
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--reader-leading', String(lineHeight));
    }
  }, [lineHeight]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.dialogue = avatarStyle;
    }
  }, [avatarStyle]);

  const setAvatarStyle = useCallback((style: AvatarStyle) => {
    setAvatarStyleState(style);
    saveAvatarStyle(style);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      if (prev === 'light') return 'sepia';
      if (prev === 'sepia') return 'dark';
      return 'light';
    });
  }, []);

  return {
    theme,
    setTheme,
    toggleTheme,
    fontFamily,
    setFontFamily,
    fontSize,
    setFontSize,
    lineHeight,
    setLineHeight,
    avatarStyle,
    setAvatarStyle,
  };
}
