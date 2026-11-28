import type { ThemeMode } from '@/brand/theme/theme-mode';

/**
 * Builds the inline pre-paint theme script.
 *
 * `scripts/brand/build-brand.ts` inlines the returned string into `<head>` of index.html
 * so that `data-theme`, `data-theme-mode` and `color-scheme` are set on `<html>` before the
 * first paint. It must stay plain ES5 and a single line, because it runs before any bundle.
 * It reads the stored mode from localStorage, falls back to `defaultMode` for anything
 * unexpected, and never throws.
 */
export function createThemeScript(options: { storageKey: string; defaultMode: ThemeMode }): string {
  const key = JSON.stringify(options.storageKey).replace(/</g, '\\u003c');
  const fallback = JSON.stringify(options.defaultMode);
  return [
    '(function(){',
    'try{',
    'var mode=null;',
    'try{mode=window.localStorage.getItem(' + key + ');}catch(e){}',
    "if(mode!=='system'&&mode!=='light'&&mode!=='dark'){mode=" + fallback + ';}',
    "var dark=mode==='dark'||(mode==='system'&&!!window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);",
    'var r=document.documentElement;',
    "r.setAttribute('data-theme',dark?'dark':'light');",
    "r.setAttribute('data-theme-mode',mode);",
    "r.style.colorScheme=dark?'dark':'light';",
    '}catch(e){}',
    '})();',
  ].join('');
}
