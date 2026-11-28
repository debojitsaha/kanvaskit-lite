import { useRef, type KeyboardEvent } from 'react';
import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';

import type { ThemeMode } from '@/brand/theme/theme-mode';
import { useTheme } from '@/brand/theme/use-theme';

interface ThemeOption {
  mode: ThemeMode;
  label: string;
  Icon: LucideIcon;
}

const mThemeOptions: readonly ThemeOption[] = [
  { mode: 'system', label: 'System theme', Icon: Monitor },
  { mode: 'light', label: 'Light theme', Icon: Sun },
  { mode: 'dark', label: 'Dark theme', Icon: Moon },
];

const mContainerBase =
  'inline-flex items-center gap-0.5 rounded-md border border-border bg-background p-0.5';
const mButtonBase =
  'inline-flex size-7 items-center justify-center rounded-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring';
const mButtonChecked = 'bg-accent text-accent-foreground';

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { mode, setMode } = useTheme();
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const current = mThemeOptions.findIndex((option) => option.mode === mode);
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = (current + step + mThemeOptions.length) % mThemeOptions.length;
    const option = mThemeOptions[next];
    if (!option) return;
    setMode(option.mode);
    buttonRefs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      onKeyDown={onKeyDown}
      className={[mContainerBase, className].filter(Boolean).join(' ')}
    >
      {mThemeOptions.map(({ mode: option, label, Icon }, index) => {
        const checked = mode === option;
        return (
          <button
            key={option}
            ref={(element) => {
              buttonRefs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={label}
            title={label}
            tabIndex={checked ? 0 : -1}
            onClick={() => {
              setMode(option);
            }}
            className={[mButtonBase, checked ? mButtonChecked : ''].filter(Boolean).join(' ')}
          >
            <Icon size={16} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
