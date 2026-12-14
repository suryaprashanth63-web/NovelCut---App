import type { ReaderSettings, ReaderTheme } from '../types/book';

export const APP_COLORS = {
  bg: '#FAF8F4',
  surface: '#FFFFFF',
  surfaceMuted: '#F2EFE9',
  ink: '#1E1E24',
  inkMuted: '#6B665F',
  inkSubtle: '#9A948B',
  border: '#EAE4DA',
  accent: '#C4893B',
  accentDark: '#A6712B',
  accentSoft: '#FBF3E6',
  sage: '#4B6455',
  sageDark: '#364B3F',
  sageSoft: '#EBF0EC',
  gold: '#E2A43B',
  goldSoft: '#FDF4E3',
  forest: '#2E6B53',
  forestSoft: '#E6F2EC',
  cinemaDark: '#1F1C18',
};

export interface ReaderThemePalette {
  id: ReaderTheme;
  label: string;
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  border: string;
  accent: string;
  statusBarStyle: 'dark' | 'light';
}

export const READER_THEMES: Record<ReaderTheme, ReaderThemePalette> = {
  light: {
    id: 'light',
    label: 'Paper',
    background: '#FAF8F4',
    surface: '#FFFFFF',
    text: '#1E1E24',
    mutedText: '#6B665F',
    border: '#EAE4DA',
    accent: '#C4893B',
    statusBarStyle: 'dark',
  },
  sepia: {
    id: 'sepia',
    label: 'Sepia',
    background: '#F4ECD8',
    surface: '#EFE3C8',
    text: '#433422',
    mutedText: '#78634B',
    border: '#DFCFAF',
    accent: '#A6712B',
    statusBarStyle: 'dark',
  },
  dark: {
    id: 'dark',
    label: 'Night',
    background: '#161412',
    surface: '#211E1B',
    text: '#EBE6DD',
    mutedText: '#9F998E',
    border: '#332E29',
    accent: '#E2A43B',
    statusBarStyle: 'light',
  },
};

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  theme: 'light',
  fontSize: 18,
  lineHeightMultiplier: 1.65,
};
