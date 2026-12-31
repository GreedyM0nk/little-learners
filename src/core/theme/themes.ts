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
    swatchPrimary: '#FF9F1C',
    swatchSecondary: '#2EC4B6',
    swatchBg: '#FFF8EB',
  },
  {
    id: 'sky',
    nameKey: 'settings.themes.sky',
    swatchPrimary: '#3B82F6',
    swatchSecondary: '#14B8A6',
    swatchBg: '#F0F9FF',
  },
  {
    id: 'meadow',
    nameKey: 'settings.themes.meadow',
    swatchPrimary: '#22C55E',
    swatchSecondary: '#F97316',
    swatchBg: '#F3FBF4',
  },
] as const;

export const DEFAULT_THEME_ID: ThemeId = 'sunny';

export function applyTheme(themeId: ThemeId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', themeId);
}
