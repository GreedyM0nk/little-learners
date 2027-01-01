export type ThemeId = 'sunny' | 'sky' | 'meadow';

export interface ThemeDefinition {
  id: ThemeId;
  nameKey: string;
  swatchPrimary: string;
  swatchSecondary: string;
  swatchBg: string;
}

export const THEMES: readonly ThemeDefinition[] = [
  {
    id: 'sunny',
    nameKey: 'settings.themes.sunny',
    swatchPrimary: '#8E83C8',
    swatchSecondary: '#83C9D3',
    swatchBg: '#FFF9EF',
  },
  {
    id: 'sky',
    nameKey: 'settings.themes.sky',
    swatchPrimary: '#4B9AA6',
    swatchSecondary: '#8E83C8',
    swatchBg: '#EAF8FA',
  },
  {
    id: 'meadow',
    nameKey: 'settings.themes.meadow',
    swatchPrimary: '#4DA692',
    swatchSecondary: '#F28B70',
    swatchBg: '#EAF8F0',
  },
] as const;

export const DEFAULT_THEME_ID: ThemeId = 'sunny';

export function applyTheme(themeId: ThemeId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', themeId);
}
