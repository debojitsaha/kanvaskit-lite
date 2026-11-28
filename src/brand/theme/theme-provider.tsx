import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';

import { mBrand } from '@/brand/brand.config';
import { ThemeContext, type ThemeContextValue } from '@/brand/theme/theme-context';
import {
  applyTheme,
  getSystemPrefersDark,
  mDarkQuery,
  readStoredMode,
  resolveTheme,
  writeStoredMode,
} from '@/brand/theme/theme-dom';
import { isThemeMode, type ThemeMode } from '@/brand/theme/theme-mode';

export interface ThemeProviderProps {
  children: ReactNode;
  storageKey?: string;
  defaultMode?: ThemeMode;
}

export function ThemeProvider({
  children,
  storageKey = mBrand.theme.storageKey,
  defaultMode = mBrand.theme.defaultMode,
}: ThemeProviderProps) {
  const [mode, setModeState] = useState<ThemeMode>(() => readStoredMode(storageKey, defaultMode));
  const [prefersDark, setPrefersDark] = useState<boolean>(() => getSystemPrefersDark());

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia(mDarkQuery);
    const onChange = (event: MediaQueryListEvent) => {
      setPrefersDark(event.matches);
    };
    query.addEventListener('change', onChange);
    return () => {
      query.removeEventListener('change', onChange);
    };
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey && isThemeMode(event.newValue)) {
        setModeState(event.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
    };
  }, [storageKey]);

  const resolvedTheme = resolveTheme(mode, prefersDark);

  useLayoutEffect(() => {
    applyTheme(document.documentElement, mode, resolvedTheme);
  }, [mode, resolvedTheme]);

  const setMode = useCallback(
    (next: ThemeMode) => {
      writeStoredMode(storageKey, next);
      setModeState(next);
    },
    [storageKey],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, resolvedTheme, setMode }),
    [mode, resolvedTheme, setMode],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
