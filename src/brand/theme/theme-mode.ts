/** User-selectable theme modes. `system` follows the OS colour scheme. */
export const mThemeModes = ['system', 'light', 'dark'] as const;

/** A theme mode the user can pick. */
export type ThemeMode = (typeof mThemeModes)[number];

/** The concrete theme applied to the DOM. */
export type ResolvedTheme = 'light' | 'dark';

/** Type guard: true when `value` is one of `mThemeModes`. */
export function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === 'string' && (mThemeModes as readonly string[]).includes(value);
}
