import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { applyTheme, readStoredMode, resolveTheme, writeStoredMode } from '@/brand/theme/theme-dom';
import { isThemeMode } from '@/brand/theme/theme-mode';
import { createThemeScript } from '@/brand/theme/theme-script';

let keySeq = 0;
const mUsedKeys: string[] = [];

function nextKey(): string {
  keySeq += 1;
  const key = `kanvaskit:test:${String(keySeq)}`;
  mUsedKeys.push(key);
  return key;
}

afterEach(() => {
  for (const key of mUsedKeys.splice(0)) {
    window.localStorage.removeItem(key);
  }
});

describe('resolveTheme', () => {
  it('system follows the OS: dark when prefersDark is true', () => {
    expect(resolveTheme('system', true)).toBe('dark');
  });

  it('system follows the OS: light when prefersDark is false', () => {
    expect(resolveTheme('system', false)).toBe('light');
  });

  it('light ignores prefersDark', () => {
    expect(resolveTheme('light', true)).toBe('light');
  });

  it('dark ignores prefersDark', () => {
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});

describe('readStoredMode', () => {
  it('returns a stored valid mode', () => {
    const key = nextKey();
    window.localStorage.setItem(key, 'dark');
    expect(readStoredMode(key, 'system')).toBe('dark');
  });

  it('returns the fallback for an invalid stored value', () => {
    const key = nextKey();
    window.localStorage.setItem(key, 'auto');
    expect(readStoredMode(key, 'light')).toBe('light');
  });

  it('returns the fallback when nothing is stored', () => {
    expect(readStoredMode(nextKey(), 'light')).toBe('light');
  });
});

describe('writeStoredMode', () => {
  it('round-trips through readStoredMode', () => {
    const key = nextKey();
    writeStoredMode(key, 'light');
    expect(readStoredMode(key, 'system')).toBe('light');
    writeStoredMode(key, 'system');
    expect(readStoredMode(key, 'dark')).toBe('system');
  });
});

describe('applyTheme', () => {
  it('sets data-theme, data-theme-mode and color-scheme on the element', () => {
    const element = document.createElement('div');
    applyTheme(element, 'system', 'dark');
    expect(element.dataset.theme).toBe('dark');
    expect(element.dataset.themeMode).toBe('system');
    expect(element.style.colorScheme).toBe('dark');
  });
});

function runThemeScript(script: string): void {
  // The inline script is trusted build output; running it is exactly what this test checks.
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const run = new Function(script) as () => void;
  run();
}

describe('createThemeScript', () => {
  const root = document.documentElement;
  let savedTheme: string | null = null;
  let savedMode: string | null = null;
  let savedScheme = '';

  beforeEach(() => {
    savedTheme = root.getAttribute('data-theme');
    savedMode = root.getAttribute('data-theme-mode');
    savedScheme = root.style.colorScheme;
  });

  afterEach(() => {
    restoreAttribute('data-theme', savedTheme);
    restoreAttribute('data-theme-mode', savedMode);
    root.style.colorScheme = savedScheme;
  });

  function restoreAttribute(name: string, value: string | null): void {
    if (value === null) {
      root.removeAttribute(name);
    } else {
      root.setAttribute(name, value);
    }
  }

  it('produces a single line', () => {
    const script = createThemeScript({ storageKey: nextKey(), defaultMode: 'system' });
    expect(script).not.toContain('\n');
  });

  it('applies a stored dark mode to <html>', () => {
    const key = nextKey();
    window.localStorage.setItem(key, 'dark');
    const script = createThemeScript({ storageKey: key, defaultMode: 'system' });
    runThemeScript(script);
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(root.getAttribute('data-theme-mode')).toBe('dark');
  });

  it('applies a stored light mode to <html>', () => {
    const key = nextKey();
    window.localStorage.setItem(key, 'light');
    const script = createThemeScript({ storageKey: key, defaultMode: 'system' });
    runThemeScript(script);
    expect(root.getAttribute('data-theme')).toBe('light');
    expect(root.getAttribute('data-theme-mode')).toBe('light');
  });

  it('falls back to defaultMode for a garbage stored value', () => {
    const key = nextKey();
    window.localStorage.setItem(key, 'garbage');
    const script = createThemeScript({ storageKey: key, defaultMode: 'light' });
    runThemeScript(script);
    expect(root.getAttribute('data-theme-mode')).toBe('light');
    expect(root.getAttribute('data-theme')).toBe('light');
  });
});

describe('isThemeMode', () => {
  it.each(['system', 'light', 'dark'])('accepts %s', (value) => {
    expect(isThemeMode(value)).toBe(true);
  });

  it.each(['auto', null, 1])('rejects %s', (value) => {
    expect(isThemeMode(value)).toBe(false);
  });
});
