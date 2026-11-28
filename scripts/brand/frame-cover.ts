import { readFileSync, statSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { mBrand } from '@/brand/brand.config';

/**
 * Frames a raw app screenshot in a macOS-style window on the brand background.
 * One PNG is written per size in mBrand.cover.sizes. The screenshot itself is only scaled.
 *
 * Usage: pnpm cover:frame [--input <path>]   (default input: docs/media/cover-raw.png)
 */

type CoverSize = (typeof mBrand.cover.sizes)[number];

interface ImageSize {
  width: number;
  height: number;
}

const mRepoRoot = fileURLToPath(new URL('../..', import.meta.url));
const mDefaultInput = join(mRepoRoot, 'docs/media/cover-raw.png');
const mOutputDir = join(mRepoRoot, 'docs/media');
const mReferenceWidth = 1600;
const mMaxFraction = 0.86;
const mChromeColour = '#E9E9EC';
const mChromeBorderColour = '#D4D4D8';
const mTitleColour = '#4B4B52';
const mTrafficLights = ['#FF5F57', '#FEBC2E', '#28C840'] as const;
const mPngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function px(value: number): string {
  return `${String(Math.round(value))}px`;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function parseInputPath(args: string[]): string {
  const index = args.indexOf('--input');
  if (index === -1) return mDefaultInput;
  const value = args[index + 1];
  if (value === undefined || value.startsWith('--')) {
    throw new Error('--input needs a file path');
  }
  return resolve(value);
}

// Reads width and height from the IHDR chunk: bytes 16-19 and 20-23, big-endian.
function readPngSize(buffer: Buffer): ImageSize {
  if (buffer.length < 24 || !buffer.subarray(0, 8).equals(mPngSignature)) {
    throw new Error('Input is not a PNG file');
  }
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function buildPageHtml(size: CoverSize, imageSrc: string, image: ImageSize): string {
  const { from, to, glow } = mBrand.cover.background;
  const s = size.width / mReferenceWidth;
  const tb = Math.round(38 * s);
  const aspect = image.width / image.height;
  const winW = Math.round(
    Math.min(mMaxFraction * size.width, (mMaxFraction * size.height - tb) * aspect),
  );
  const winH = Math.round(winW / aspect + tb);
  const lightSize = Math.round(12 * s);
  const lightGap = Math.round(8 * s);
  const lightsLeft = Math.round(14 * s);
  const radius = Math.round(12 * s);
  const titleSize = Math.round(13 * s);
  const shadow = `0 ${px(Math.round(30 * s))} ${px(Math.round(80 * s))} rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.10)`;
  const lights = mTrafficLights
    .map((colour) => `<span class="light" style="background:${colour}"></span>`)
    .join('');

  const style = `
    html, body { margin: 0; width: ${px(size.width)}; height: ${px(size.height)}; overflow: hidden; }
    body {
      background: radial-gradient(circle at 85% 10%, ${glow}55 0%, transparent 45%),
        linear-gradient(135deg, ${from} 0%, ${from} 35%, ${to} 130%);
      display: flex; align-items: center; justify-content: center;
    }
    .window {
      position: relative; width: ${px(winW)}; height: ${px(winH)};
      border-radius: ${px(radius)}; overflow: hidden; box-shadow: ${shadow};
    }
    .bar {
      position: relative; height: ${px(tb)}; box-sizing: border-box;
      background: ${mChromeColour}; border-bottom: 1px solid ${mChromeBorderColour};
    }
    .lights {
      position: absolute; left: ${px(lightsLeft)}; top: 50%;
      transform: translateY(-50%); display: flex; gap: ${px(lightGap)};
    }
    .light {
      width: ${px(lightSize)}; height: ${px(lightSize)}; border-radius: 50%;
      box-sizing: border-box; border: 0.5px solid rgba(0,0,0,0.12);
    }
    .title {
      position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
      font-family: -apple-system, 'SF Pro Text', system-ui, sans-serif;
      font-weight: 600; font-size: ${px(titleSize)}; color: ${mTitleColour};
    }
    .shot { display: block; width: 100%; }
  `;

  return `<!doctype html>
<html><head><meta charset="utf-8"><style>${style}</style></head>
<body>
  <div class="window">
    <div class="bar">
      <div class="lights">${lights}</div>
      <div class="title">${mBrand.name}</div>
    </div>
    <img class="shot" src="${imageSrc}" alt="">
  </div>
</body></html>`;
}

async function main(): Promise<void> {
  const inputPath = parseInputPath(process.argv.slice(2));
  const buffer = readFileSync(inputPath);
  const image = readPngSize(buffer);
  const imageSrc = `data:image/png;base64,${buffer.toString('base64')}`;
  await mkdir(mOutputDir, { recursive: true });

  const executablePath = process.env.PW_CHROMIUM_EXECUTABLE;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  try {
    for (const size of mBrand.cover.sizes) {
      const page = await browser.newPage({
        viewport: { width: size.width, height: size.height },
        deviceScaleFactor: 1,
      });
      try {
        await page.setContent(buildPageHtml(size, imageSrc, image));
        const outPath = join(mOutputDir, `${size.name}.png`);
        await page.screenshot({ path: outPath, type: 'png' });
        const kb = (statSync(outPath).size / 1024).toFixed(1);
        console.log(`cover: wrote ${relative(mRepoRoot, outPath)} (${kb} KB)`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(`cover: ${getErrorMessage(error)}`);
  process.exitCode = 1;
});
