import { describe, expect, it } from 'vitest';

import { mBrand } from '@/brand/brand.config';
import { getLogoShapes, renderLogoSvg } from '@/brand/logo-paths';

describe('renderLogoSvg', () => {
  it('renders the icon with the icon viewBox, CSS variables and a title', () => {
    const svg = renderLogoSvg('icon', 'css-vars');
    expect(svg).toContain('viewBox="0 0 280 250"');
    expect(svg).toContain('var(--brand-ink)');
    expect(svg).toContain('<title>Kanvaskit</title>');
  });

  it('renders the logo with literal colours and no CSS variables', () => {
    const svg = renderLogoSvg('logo', mBrand.logo.light);
    expect(svg).toContain(mBrand.logo.light.accent);
    expect(svg).not.toContain('var(--');
  });

  it('escapes the title', () => {
    const svg = renderLogoSvg('icon', 'css-vars', { title: 'a<b' });
    expect(svg).toContain('a&lt;b');
  });
});

describe('getLogoShapes', () => {
  it('logo has the icon shapes followed by the wordmark shapes', () => {
    expect(getLogoShapes('logo').length).toBe(
      getLogoShapes('icon').length + getLogoShapes('wordmark').length,
    );
  });
});
