/// <reference lib="dom" />

import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { statSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Locator, type Page } from '@playwright/test';
import { mBrand } from '@/brand/brand.config';

interface Point {
  x: number;
  y: number;
}

const mRepoRoot = fileURLToPath(new URL('../..', import.meta.url));
const mMediaDir = join(mRepoRoot, 'docs/media');
const mPreviewPort = '4174';
const mPreviewUrl = `http://127.0.0.1:${mPreviewPort}/`;
const mPreviewTimeoutMs = 30_000;
const mViewport = { width: 1440, height: 900 };
const mArtboardUnits = 1080;
const mShapeUnits = 400;
const mTargetUnits = 220;
const mDuplicateUnits = 160;
const mCursorStart: Point = { x: 720, y: 450 };
const mArtworkHtml = `<!doctype html><html><head><meta charset="utf-8" /><style>
html,body{margin:0;width:${String(mArtboardUnits)}px;height:${String(mArtboardUnits)}px;overflow:hidden;background:#F3F4FA}
.art{position:relative;width:100%;height:100%;overflow:hidden;background:#F3F4FA}
.glow{position:absolute;inset:-10%;filter:blur(40px)}
.glow-indigo{background:radial-gradient(circle at 25% 25%,rgba(85,51,255,0.25) 0%,rgba(85,51,255,0) 50%)}
.glow-cyan{background:radial-gradient(circle at 80% 80%,rgba(16,192,232,0.3) 0%,rgba(16,192,232,0) 50%)}
.dot{position:absolute;border-radius:50%;filter:blur(8px)}
.dot-1{left:8%;top:62%;width:170px;height:170px;background:rgba(85,51,255,0.10)}
.dot-2{left:62%;top:10%;width:110px;height:110px;background:rgba(16,192,232,0.12)}
.dot-3{left:70%;top:52%;width:80px;height:80px;background:rgba(85,51,255,0.08)}
</style></head><body><div class="art">
<div class="glow glow-indigo"></div><div class="glow glow-cyan"></div>
<div class="dot dot-1"></div><div class="dot dot-2"></div><div class="dot dot-3"></div>
</div></body></html>`;

// Runs in the page before any app script: applies the light theme and draws a cursor
// that Playwright's synthetic mouse moves can be seen on in the recording.
function installDemoHelpers(storageKey: string): void {
  try {
    localStorage.setItem(storageKey, 'light');
  } catch {
    // Storage can be blocked; the app then falls back to its default theme.
  }
  document.addEventListener('DOMContentLoaded', () => {
    const cursor = document.createElement('div');
    Object.assign(cursor.style, {
      position: 'fixed',
      left: '0px',
      top: '0px',
      width: '18px',
      height: '18px',
      boxSizing: 'border-box',
      borderRadius: '50%',
      background: '#0D1430',
      border: '2px solid #FFFFFF',
      boxShadow: '0 2px 6px rgba(0, 0, 0, 0.45)',
      pointerEvents: 'none',
      zIndex: '2147483647',
      transition: 'none',
    });
    let x = 0;
    let y = 0;
    let scale = 1;
    const apply = (): void => {
      cursor.style.transform = `translate(${String(x - 9)}px, ${String(y - 9)}px) scale(${String(scale)})`;
    };
    apply();
    window.addEventListener(
      'mousemove',
      (event) => {
        x = event.clientX;
        y = event.clientY;
        apply();
      },
      { passive: true },
    );
    window.addEventListener('mousedown', () => {
      scale = 0.8;
      apply();
    });
    window.addEventListener('mouseup', () => {
      scale = 1;
      apply();
    });
    document.body.append(cursor);
  });
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function pause(page: Page, ms: number): Promise<void> {
  return page.waitForTimeout(ms);
}

function moveTo(page: Page, x: number, y: number): Promise<void> {
  return page.mouse.move(x, y, { steps: 25 });
}

async function clickLocator(page: Page, locator: Locator): Promise<void> {
  const box = await locator.boundingBox();
  if (!box) throw new Error('demo: target has no bounding box');
  await moveTo(page, box.x + box.width / 2, box.y + box.height / 2);
  await pause(page, 150);
  await page.mouse.down();
  await page.mouse.up();
  await pause(page, 300);
}

async function drag(page: Page, from: Point, to: Point): Promise<void> {
  await moveTo(page, from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 30 });
  await page.mouse.up();
  await pause(page, 300);
}

function sizeKb(path: string): string {
  return (statSync(path).size / 1024).toFixed(1);
}

async function renderArtwork(browser: Browser, artworkPath: string): Promise<void> {
  const context = await browser.newContext({
    viewport: { width: mArtboardUnits, height: mArtboardUnits },
    deviceScaleFactor: 1,
  });
  try {
    const page = await context.newPage();
    await page.setContent(mArtworkHtml);
    await page.screenshot({ path: artworkPath });
    console.log(`demo: rendered artwork (${String(mArtboardUnits)}x${String(mArtboardUnits)})`);
  } finally {
    await context.close();
  }
}

function startPreview(): ChildProcess {
  // Detached so the whole process group (pnpm + vite) can be stopped together.
  return spawn(
    'pnpm',
    ['exec', 'vite', 'preview', '--port', mPreviewPort, '--strictPort', '--host', '127.0.0.1'],
    { cwd: mRepoRoot, stdio: 'ignore', detached: true },
  );
}

async function waitForPreview(): Promise<void> {
  const deadline = Date.now() + mPreviewTimeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(mPreviewUrl);
      if (response.status === 200) return;
    } catch {
      // Server not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`demo: preview server did not return 200 at ${mPreviewUrl} within 30s`);
}

function stopPreview(server: ChildProcess): void {
  if (server.pid === undefined) return;
  try {
    process.kill(-server.pid, 'SIGTERM');
  } catch {
    // The group already exited.
  }
}

interface ArtboardFrame {
  cx: number;
  cy: number;
  zoom: number;
}

// The artboard is centred in the canvas; its on-screen side is its design size times zoom.
async function readArtboardFrame(page: Page): Promise<ArtboardFrame> {
  const label = await page
    .getByText(/^\d+%$/)
    .first()
    .textContent();
  const percent = Number.parseInt(label ?? '', 10);
  if (!Number.isFinite(percent)) throw new Error('demo: could not read the zoom label');
  const box = await page.locator('[data-kanvaskit-canvas]').boundingBox();
  if (!box) throw new Error('demo: canvas has no bounding box');
  return { cx: box.x + box.width / 2, cy: box.y + box.height / 2, zoom: percent / 100 };
}

function artboardPoint(frame: ArtboardFrame, fx: number, fy: number): Point {
  const side = mArtboardUnits * frame.zoom;
  return { x: frame.cx + (fx - 0.5) * side, y: frame.cy + (fy - 0.5) * side };
}

// Drags a freshly spawned or duplicated shape (its centre at `grab`, size `current` design
// units) so that its centre ends at the artboard fraction `centre`, then resizes it from the
// bottom-right corner handle to `size` design units. Fabric keeps the top-left corner fixed.
async function placeAndResize(
  page: Page,
  frame: ArtboardFrame,
  grab: Point,
  current: number,
  centre: Point,
  size: number,
): Promise<void> {
  const z = frame.zoom;
  const target = artboardPoint(frame, centre.x, centre.y);
  const offset = (current / 2 - size / 2) * z;
  const moved: Point = { x: target.x + offset, y: target.y + offset };
  await drag(page, grab, moved);
  const handle: Point = { x: moved.x + (current / 2) * z, y: moved.y + (current / 2) * z };
  const end: Point = {
    x: moved.x + (size - current / 2) * z,
    y: moved.y + (size - current / 2) * z,
  };
  await drag(page, handle, end);
}

async function recordDemo(browser: Browser, tmp: string, artworkPath: string): Promise<string> {
  const context = await browser.newContext({
    viewport: mViewport,
    deviceScaleFactor: 2,
    colorScheme: 'light',
    recordVideo: { dir: tmp, size: { width: mViewport.width, height: mViewport.height } },
  });
  await context.addInitScript(installDemoHelpers, mBrand.theme.storageKey);
  const page = await context.newPage();
  const video = page.video();
  if (!video) throw new Error('demo: page video recording is not available');
  const startedAt = Date.now();
  const elapsed = (): string => ((Date.now() - startedAt) / 1000).toFixed(1);

  await page.goto(mPreviewUrl);
  await page.waitForSelector('[data-kanvaskit-canvas] canvas');
  await pause(page, 1200);
  await moveTo(page, mCursorStart.x, mCursorStart.y);

  // Upload the artwork through the native file chooser.
  const chooserPromise = page.waitForEvent('filechooser');
  await clickLocator(page, page.getByRole('button', { name: 'Upload image' }));
  await (await chooserPromise).setFiles(artworkPath);
  await pause(page, 1200);

  const frame = await readArtboardFrame(page);
  const spawn = artboardPoint(frame, 0.5, 0.5);

  // Rectangle: lower-left, resized to 55% of its default 400-unit size.
  await clickLocator(page, page.getByRole('button', { name: 'Add rectangle' }));
  await placeAndResize(page, frame, spawn, mShapeUnits, { x: 0.3, y: 0.68 }, mTargetUnits);
  await pause(page, 400);

  // Ellipse: right of centre, resized the same way.
  await clickLocator(page, page.getByRole('button', { name: 'Add ellipse' }));
  await placeAndResize(page, frame, spawn, mShapeUnits, { x: 0.7, y: 0.45 }, mTargetUnits);
  await pause(page, 400);

  // Duplicate the ellipse (copy sits slightly offset) and shrink the copy lower-right.
  await clickLocator(page, page.getByRole('button', { name: 'Duplicate' }));
  const copyGrab = artboardPoint(frame, 0.7 + 10 / mArtboardUnits, 0.45 + 10 / mArtboardUnits);
  await placeAndResize(page, frame, copyGrab, mTargetUnits, { x: 0.72, y: 0.75 }, mDuplicateUnits);
  await pause(page, 400);

  // Text: add, place near the top, retype, then leave edit mode by clicking the empty
  // workspace (not Escape) and single-click it so it is selected without a caret.
  await clickLocator(page, page.getByRole('button', { name: 'Add text' }));
  const textTo = artboardPoint(frame, 0.5, 0.2);
  await drag(page, spawn, textTo);
  await page.mouse.dblclick(textTo.x, textTo.y);
  await pause(page, 300);
  await page.keyboard.press('Control+A');
  await page.keyboard.type('Make it yours.', { delay: 70 });
  await pause(page, 400);
  const canvasBox = await page.locator('[data-kanvaskit-canvas]').boundingBox();
  if (!canvasBox) throw new Error('demo: canvas has no bounding box');
  await page.mouse.click(canvasBox.x + 40, canvasBox.y + canvasBox.height - 40);
  await pause(page, 600);
  await page.mouse.click(textTo.x, textTo.y);
  await pause(page, 400);

  // Layers: hide and show the second item.
  const layers = page.getByRole('complementary', { name: 'Layers' });
  await clickLocator(page, layers.getByRole('button', { name: 'Hide layer' }).nth(1));
  await pause(page, 700);
  await clickLocator(page, layers.getByRole('button', { name: 'Show layer' }).first());
  await pause(page, 700);

  // Cover frame: cursor parked beside the selected text, lossless 2x screenshot.
  await moveTo(page, textTo.x + 120, textTo.y + 60);
  await pause(page, 600);
  const coverPath = join(mMediaDir, 'cover-raw.png');
  await page.screenshot({ path: coverPath });
  console.log(`demo: cover captured at ${elapsed()}s`);

  // Zoom in twice, then fit.
  for (let i = 0; i < 2; i += 1) {
    await clickLocator(page, page.getByRole('button', { name: 'Zoom in' }));
    await pause(page, 500);
  }
  await clickLocator(page, page.getByRole('button', { name: 'Zoom to fit' }));
  await pause(page, 800);

  // Theme cycle.
  await clickLocator(page, page.getByRole('radio', { name: 'Dark theme' }));
  await pause(page, 1800);
  await clickLocator(page, page.getByRole('radio', { name: 'Light theme' }));
  await pause(page, 900);
  await clickLocator(page, page.getByRole('radio', { name: 'System theme' }));
  await pause(page, 800);

  await context.close();
  const webmPath = join(tmp, 'demo.webm');
  await video.saveAs(webmPath);
  console.log(`demo: recorded ${elapsed()}s of wall-clock time`);
  return webmPath;
}

function runFfmpeg(args: string[]): void {
  const result = spawnSync('ffmpeg', args, { cwd: mRepoRoot, stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`ffmpeg exited with status ${String(result.status)}`);
}

function encodeOutputs(webmPath: string): void {
  const mp4Path = join(mMediaDir, 'demo.mp4');
  const gifPath = join(mMediaDir, 'demo.gif');
  runFfmpeg([
    '-y',
    '-i',
    webmPath,
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '22',
    '-preset',
    'slow',
    '-movflags',
    '+faststart',
    '-an',
    mp4Path,
  ]);
  runFfmpeg([
    '-y',
    '-i',
    webmPath,
    '-vf',
    'fps=10,scale=720:-1:flags=lanczos,split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
    gifPath,
  ]);
  console.log(`demo: wrote docs/media/demo.mp4 (${sizeKb(mp4Path)} KB)`);
  console.log(`demo: wrote docs/media/demo.gif (${sizeKb(gifPath)} KB)`);
}

async function main(): Promise<void> {
  const tmp = await mkdtemp(join(tmpdir(), 'kanvaskit-demo-'));
  try {
    const artworkPath = join(tmp, 'artwork.png');
    const executablePath = process.env.PW_CHROMIUM_EXECUTABLE;
    const browser = await chromium.launch({
      ...(executablePath ? { executablePath } : {}),
    });
    let webmPath: string;
    try {
      await renderArtwork(browser, artworkPath);
      const server = startPreview();
      try {
        await waitForPreview();
        webmPath = await recordDemo(browser, tmp, artworkPath);
      } finally {
        stopPreview(server);
      }
    } finally {
      await browser.close();
    }
    encodeOutputs(webmPath);
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

main().catch((error: unknown) => {
  console.error(`demo: ${getErrorMessage(error)}`);
  process.exitCode = 1;
});
