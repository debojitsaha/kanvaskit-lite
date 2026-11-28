import { createContext } from 'react';

import type { ResolvedTheme, ThemeMode } from '@/brand/theme/theme-mode';

export interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
