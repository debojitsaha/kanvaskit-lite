import { z } from 'zod';

import { mThemeModes } from '@/brand/theme/theme-mode';

/** A hex colour in `#RRGGBB` or `#RRGGBBAA` form. */
export const HexColorSchema = z
  .string()
  .regex(/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, 'Expected #RRGGBB or #RRGGBBAA');

/** Semantic colour tokens for one theme. Each key maps to a CSS variable in kebab-case. */
export const ThemeTokensSchema = z.object({
  background: HexColorSchema,
  foreground: HexColorSchema,
  card: HexColorSchema,
  cardForeground: HexColorSchema,
  popover: HexColorSchema,
  popoverForeground: HexColorSchema,
  primary: HexColorSchema,
  primaryForeground: HexColorSchema,
  secondary: HexColorSchema,
  secondaryForeground: HexColorSchema,
  muted: HexColorSchema,
  mutedForeground: HexColorSchema,
  accent: HexColorSchema,
  accentForeground: HexColorSchema,
  destructive: HexColorSchema,
  border: HexColorSchema,
  input: HexColorSchema,
  ring: HexColorSchema,
  workspace: HexColorSchema,
  selection: HexColorSchema,
});

/** Colours used by the logo mark in one theme: ink (wordmark), accent and dot. */
export const LogoColorsSchema = z.object({
  ink: HexColorSchema,
  accent: HexColorSchema,
  dot: HexColorSchema,
});

/** The full brand configuration: identity, links, palette, logo, themes, cover art and theme behaviour. */
export const BrandConfigSchema = z.object({
  name: z.string().min(1),
  tagline: z.string().min(1),
  links: z.object({
    website: z.url(),
    waitlist: z.url(),
    repo: z.url(),
    demo: z.url(),
  }),
  palette: z.object({
    navy: HexColorSchema,
    indigo: HexColorSchema,
    indigoLight: HexColorSchema,
    cyan: HexColorSchema,
    offWhite: HexColorSchema,
  }),
  logo: z.object({
    light: LogoColorsSchema,
    dark: LogoColorsSchema,
  }),
  /** Default fill colours for new canvas objects. */
  objects: z.object({
    text: HexColorSchema,
    rect: HexColorSchema,
    ellipse: HexColorSchema,
  }),
  themes: z.object({
    light: ThemeTokensSchema,
    dark: ThemeTokensSchema,
  }),
  radius: z.string().min(1),
  theme: z.object({
    storageKey: z.string().min(1),
    defaultMode: z.enum(mThemeModes),
  }),
  cover: z.object({
    background: z.object({
      from: HexColorSchema,
      to: HexColorSchema,
      glow: HexColorSchema,
    }),
    sizes: z
      .array(
        z.object({
          name: z.string().regex(/^[a-z0-9-]+$/),
          width: z.number().int().positive(),
          height: z.number().int().positive(),
        }),
      )
      .min(1),
    frameAt: z.string().min(1),
  }),
});

/** Inferred type of `ThemeTokensSchema`. */
export type ThemeTokens = z.infer<typeof ThemeTokensSchema>;

/** Inferred type of `LogoColorsSchema`. */
export type LogoColors = z.infer<typeof LogoColorsSchema>;

/** Inferred type of `BrandConfigSchema`. */
export type BrandConfig = z.infer<typeof BrandConfigSchema>;

/** Name of a semantic colour token (a key of `ThemeTokens`). */
export type ThemeTokenName = keyof ThemeTokens;
