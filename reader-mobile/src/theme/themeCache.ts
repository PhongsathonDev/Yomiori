import { ReaderTheme } from '../types';

let cachedTheme: ReaderTheme = 'light';

export const getCachedTheme = (): ReaderTheme => cachedTheme;

export const setCachedTheme = (theme: ReaderTheme): void => {
  cachedTheme = theme;
};
