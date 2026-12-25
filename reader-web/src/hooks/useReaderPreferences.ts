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

export function useReaderPreferences() {
  const [theme, setTheme] = useState<ReaderTheme>(loadTheme);
  const [fontFamily, setFontFamily] = useState<ReaderFontFamily>(loadFontFamily);
  const [fontSize, setFontSize] = useState<number>(loadFontSize);
  const [lineHeight, setLineHeight] = useState<number>(loadLineHeight);
  const [avatarStyle, setAvatarStyleState] = useState<AvatarStyle>(loadAvatarStyle);

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveFontFamily(fontFamily);
  }, [fontFamily]);

  useEffect(() => {
    saveFontSize(fontSize);
  }, [fontSize]);

  useEffect(() => {
    saveLineHeight(lineHeight);
  }, [lineHeight]);

  const setAvatarStyle = useCallback((style: AvatarStyle) => {
    setAvatarStyleState(style);
    saveAvatarStyle(style);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      if (prev === 'dark') return 'light';
      if (prev === 'light') return 'sepia';
      return 'dark';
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
