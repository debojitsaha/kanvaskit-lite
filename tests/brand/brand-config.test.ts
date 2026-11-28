import { describe, expect, it } from 'vitest';

import { mBrand } from '@/brand/brand.config';
import { BrandConfigSchema, HexColorSchema } from '@/brand/brand.schema';

describe('mBrand', () => {
  it('parses against BrandConfigSchema', () => {
    expect(BrandConfigSchema.safeParse(mBrand).success).toBe(true);
  });

  it('light and dark themes define the same token keys', () => {
    const lightKeys = Object.keys(mBrand.themes.light).sort();
    const darkKeys = Object.keys(mBrand.themes.dark).sort();
    expect(darkKeys).toEqual(lightKeys);
  });
});

describe('HexColorSchema', () => {
  it.each(['#0D1430', '#FFFFFF1A'])('accepts %s', (value) => {
    expect(HexColorSchema.safeParse(value).success).toBe(true);
  });

  it.each(['#123', 'red', '#GGGGGG'])('rejects %s', (value) => {
    expect(HexColorSchema.safeParse(value).success).toBe(false);
  });
});

describe('BrandConfigSchema', () => {
  it('rejects a config whose website link is not a URL', () => {
    const result = BrandConfigSchema.safeParse({
      ...mBrand,
      links: { ...mBrand.links, website: 'not-a-url' },
    });
    expect(result.success).toBe(false);
  });
});
