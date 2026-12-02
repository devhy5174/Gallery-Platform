import { createContext, useContext } from 'react';
import type { ThemeConfig } from './types';
import { defaultTheme } from './default/config';

export const ThemeContext = createContext<ThemeConfig>(defaultTheme);
export const useTheme = () => useContext(ThemeContext);
