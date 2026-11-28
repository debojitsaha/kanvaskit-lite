/**
 * Single source of truth for the Kanvaskit brand. Edit values here, then run `pnpm brand:build` to regenerate CSS tokens, favicons and README logos. `pnpm brand:check` fails CI if generated files are stale.
 */
import { BrandConfigSchema } from '@/brand/brand.schema';
import type { BrandConfig } from '@/brand/brand.schema';

/** Brand palette. Other colours below reference these constants. */
const mPalette = {
  navy: '#0D1430',
  indigo: '#5533FF',
  indigoLight: '#8B78FF',
  cyan: '#10C0E8',
  offWhite: '#F3F4FA',
} as const;

export const mBrand: BrandConfig = BrandConfigSchema.parse({
  // Identity
  name: 'Kanvaskit',
  tagline:
    'A free React 19 + TypeScript + Fabric.js 7 starter kit for building browser image editors.',

  // External links
  links: {
    website: 'https://kanvaskit.netlify.app',
    waitlist: 'https://tally.so/r/kbNOgR',
    repo: 'https://github.com/debojitsaha/kanvaskit-lite',
    demo: 'https://debojitsaha.github.io/kanvaskit-lite/',
  },

  // Palette
  palette: mPalette,

  // Logo colours per theme
  logo: {
    light: {
      ink: mPalette.navy,
      accent: mPalette.indigo,
      dot: mPalette.cyan,
    },
    dark: {
      ink: mPalette.offWhite,
      accent: mPalette.indigoLight,
      dot: mPalette.cyan,
    },
  },

  // Default colours for new canvas objects
  objects: {
    text: mPalette.navy,
    rect: mPalette.indigo,
    ellipse: mPalette.cyan,
  },

  // Semantic theme tokens
  themes: {
    light: {
      background: '#FFFFFF',
      foreground: mPalette.navy,
      card: '#FFFFFF',
      cardForeground: mPalette.navy,
      popover: '#FFFFFF',
      popoverForeground: mPalette.navy,
      primary: mPalette.indigo,
      primaryForeground: '#FFFFFF',
      secondary: '#F1F2F8',
      secondaryForeground: mPalette.navy,
      muted: '#F1F2F8',
      mutedForeground: '#5B6078',
      accent: '#EEEBFF',
      accentForeground: '#2A1A99',
      destructive: '#DC2626',
      border: '#E2E4EE',
      input: '#E2E4EE',
      ring: mPalette.indigo,
      workspace: '#E7E9F2',
      selection: mPalette.indigo,
    },
    dark: {
      background: '#0A0F24',
      foreground: mPalette.offWhite,
      card: '#111733',
      cardForeground: mPalette.offWhite,
      popover: '#151B3A',
      popoverForeground: mPalette.offWhite,
      primary: mPalette.indigoLight,
      primaryForeground: '#0A0F24',
      secondary: '#1A2142',
      secondaryForeground: mPalette.offWhite,
      muted: '#1A2142',
      mutedForeground: '#A3A9C2',
      accent: '#232A52',
      accentForeground: mPalette.offWhite,
      destructive: '#F87171',
      border: '#FFFFFF1A',
      input: '#FFFFFF26',
      ring: mPalette.indigoLight,
      workspace: '#060A1A',
      selection: mPalette.indigoLight,
    },
  },

  // Shape and theme behaviour
  radius: '0.625rem',
  theme: {
    storageKey: 'kanvaskit:theme',
    defaultMode: 'system',
  },

  // Cover and social image generation
  cover: {
    background: {
      from: mPalette.navy,
      to: mPalette.indigo,
      glow: mPalette.cyan,
    },
    sizes: [
      { name: 'cover', width: 1600, height: 900 },
      { name: 'og', width: 1200, height: 630 },
    ],
    frameAt: 'cover',
  },
});
