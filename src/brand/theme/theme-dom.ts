import { isThemeMode, type ResolvedTheme, type ThemeMode } from '@/brand/theme/theme-mode';

export const mDarkQuery = '(prefers-color-scheme: dark)';

export function readStoredMode(storageKey: string, fallback: ThemeMode): ThemeMode {
  try {
    const value = window.localStorage.getItem(storageKey);
    return isThemeMode(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function writeStoredMode(storageKey: string, mode: ThemeMode): void {
  try {
    window.localStorage.setItem(storageKey, mode);
  } catch {
    // Storage can be unavailable (private mode, blocked site data). The theme still applies.
  }
}

export function getSystemPrefersDark(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(mDarkQuery).matches
  );
}

export function resolveTheme(mode: ThemeMode, prefersDark: boolean): ResolvedTheme {
  if (mode === 'system') return prefersDark ? 'dark' : 'light';
  return mode;
}

export function applyTheme(root: HTMLElement, mode: ThemeMode, resolved: ResolvedTheme): void {
  root.dataset.theme = resolved;
  root.dataset.themeMode = mode;
  root.style.colorScheme = resolved;
}
