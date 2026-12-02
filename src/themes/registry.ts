import type { ThemeConfig, ThemeId } from './types';
import { defaultTheme } from './default/config';
import { colorfulTheme } from './colorful/config';

export const THEMES: ThemeConfig[] = [
  defaultTheme,
  colorfulTheme,
];

export function getTheme(id?: ThemeId | string): ThemeConfig {
  return THEMES.find((t) => t.id === id) ?? defaultTheme;
}
