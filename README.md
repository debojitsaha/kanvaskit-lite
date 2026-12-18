<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/logo-dark.svg" />
    <img src="docs/media/logo-light.svg" alt="Kanvaskit" width="360" />
  </picture>
</p>

# Kanvaskit Lite

Kanvaskit Lite is a free, MIT-licensed starter kit for building a browser image editor (a design canvas) with React 19, TypeScript and Fabric.js 7.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[Live demo](https://debojitsaha.github.io/kanvaskit-lite/) · [Website](https://kanvaskit.netlify.app) · [Pro pre-order ($35, ships 31 Jan 2027)](https://debojitx69.gumroad.com/l/lbyuo) · [Pro waitlist](https://tally.so/r/kbNOgR?utm_source=github&utm_medium=readme&utm_campaign=lite-launch)

![Kanvaskit Lite demo: adding text and shapes, duplicating, grouping, hiding a layer and zooming](docs/media/demo.gif)

## Features

- Artboard with size presets and a background color
- Zoom and pan with the mouse wheel, Space+drag, keyboard shortcuts, and fit to screen
- Text, rectangle, ellipse and images (from a file or a URL)
- Select, duplicate, delete, group, reorder and nudge objects
- Layers panel to rename, lock, hide and reorder layers
- Export PNG cropped to the artboard
- Save and load scenes as versioned JSON
- Keyboard shortcuts with a replaceable keymap
- Plugin architecture with a typed command registry
- System, light and dark themes, remembered per browser, with no flash on load

## Tech stack

- Vite 8
- React 19
- TypeScript 6 (strict)
- Fabric.js 7
- Zustand 5 (vanilla store) with Immer
- Zod 4
- Tailwind CSS 4
- Vitest (browser mode) and Playwright

## Quickstart

Requirements: Node 22 and pnpm 10.

```
git clone https://github.com/debojitsaha/kanvaskit-lite.git
cd kanvaskit-lite
corepack enable
pnpm install
pnpm dev
```

Open http://localhost:5173.

**Build:** run `pnpm build`. The output is written to `dist/`.

## Usage

Embed the editor in your own React app and add commands with the `useCommand` hook:

```tsx
import { EditorProvider, useCommand } from '@/react';
import { createLitePlugins } from '@/plugins';

const mPlugins = createLitePlugins();

function AddTextButton() {
  const { execute: addText } = useCommand('object.addText');
  return <button onClick={() => void addText({ text: 'Hello' })}>Add text</button>;
}

export function MyEditor() {
  return (
    <EditorProvider plugins={mPlugins} className="h-screen">
      <AddTextButton />
    </EditorProvider>
  );
}
```

Every action is a command. Call `editor.commands.execute('<name>', args)` or use the `useCommand` hook, which returns `{ execute, canExecute }`. Commands return a `Result`, and their argument shapes are typed, so your editor autocompletes them.

## Architecture

```
app      demo UI (toolbar, layers panel)
  |
react    EditorProvider, hooks
  |
plugins  viewport, objects, arrange, layers, io, shortcuts
  |
core     editor, commands, events, store, scene schema (no React)
```

- Layers only depend downward, and ESLint enforces it.
- Each feature is a plugin made with `definePlugin` that registers commands and listens to events.
- The store holds plain snapshots for the UI. Fabric stays the source of truth for the canvas.
- Scenes are versioned JSON, validated by Zod and upgraded by migrations.

Decision records are in [`docs/adr/`](docs/adr/).

## Keyboard shortcuts

"Mod" means Ctrl on Windows and Linux, and Cmd on macOS.

| Shortcut           | Action           |
| ------------------ | ---------------- |
| Delete / Backspace | Delete selection |
| Mod+D              | Duplicate        |
| Mod+A              | Select all       |
| Esc                | Clear selection  |
| Mod+G              | Group            |
| Mod+Shift+G        | Ungroup          |
| ]                  | Bring forward    |
| [                  | Send backward    |
| Mod+]              | Bring to front   |
| Mod+[              | Send to back     |
| Arrow keys         | Nudge 1px        |
| Shift+Arrow        | Nudge 10px       |
| Mod+= or Mod++     | Zoom in          |
| Mod+-              | Zoom out         |
| Mod+0              | Zoom to 100%     |
| Shift+1            | Zoom to fit      |
| Space+drag         | Pan              |

## Scripts

| Script        | Command            | What it does                                                                 |
| ------------- | ------------------ | ---------------------------------------------------------------------------- |
| `dev`         | `pnpm dev`         | Start the Vite dev server                                                    |
| `build`       | `pnpm build`       | Type-check, then build to `dist/`                                            |
| `preview`     | `pnpm preview`     | Serve the production build locally                                           |
| `typecheck`   | `pnpm typecheck`   | Run TypeScript without emitting files                                        |
| `lint`        | `pnpm lint`        | Run ESLint                                                                   |
| `format`      | `pnpm format`      | Format the project with Prettier                                             |
| `test`        | `pnpm test`        | Run unit and browser tests with Vitest                                       |
| `test:e2e`    | `pnpm test:e2e`    | Run end-to-end tests with Playwright                                         |
| `brand:build` | `pnpm brand:build` | Regenerate brand tokens, favicons and logos from `src/brand/brand.config.ts` |
| `brand:check` | `pnpm brand:check` | Fail if generated brand files are stale (runs in CI)                         |
| `demo:record` | `pnpm demo:record` | Record the demo video/GIF and the cover screenshot                           |

## Theming and branding

Every brand value (name, links, palette, light and dark theme tokens, logo colours, cover sizes) lives in `src/brand/brand.config.ts`.

To change the brand:

1. Edit `src/brand/brand.config.ts`.
2. Run `pnpm brand:build`.
3. Commit the generated files.

What the generator writes:

| Output                             | Contents                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------------ |
| `src/brand/generated/tokens.css`   | CSS variables and Tailwind 4 theme tokens                                      |
| `public/favicon.svg` and PNG icons | Favicon and app icons                                                          |
| `docs/media/logo-*.svg`            | Logo for the light and dark themes                                             |
| `<head>` block in `index.html`     | Title, description, theme colour, favicon links and the pre-paint theme script |

`pnpm brand:check` runs in CI. It fails if a generated file is stale or was edited by hand. `pnpm brand:build` also fails if any text colour falls below 4.5:1 contrast.

Using the logo in React:

```tsx
import { Brand } from '@/brand';

export function Header() {
  return (
    <header>
      <Brand.Logo className="h-6 w-auto" />
      <Brand.Icon decorative className="size-6" />
      <Brand.Wordmark />
      <Brand.Name />
    </header>
  );
}
```

Theme in React: `useTheme()` returns `{ mode, resolvedTheme, setMode }`. `<ThemeToggle />` is the ready-made System / Light / Dark switch. Tailwind `dark:` variants follow the `data-theme` attribute on `<html>`.

To override a value quickly without running the generator, set any CSS variable from `tokens.css` in your own stylesheet:

```css
[data-theme='dark'] {
  --primary: #ff5c8a;
}
```

## Kanvaskit Pro

Kanvaskit Pro is the paid edition. It builds on the same core and adds undo and redo, templates, PDF and SVG export, rich text with Google Fonts, snapping, crop and video editing, with full TypeScript source. An agency license for client work is sold separately.

Pre-orders are open at $35 (it will be $59 at launch). Pro ships on 31 January 2027, and if it slips past that date every pre-order gets a full refund: [pre-order Kanvaskit Pro](https://debojitx69.gumroad.com/l/lbyuo).

Not ready to buy? [Join the Pro waitlist](https://tally.so/r/kbNOgR?utm_source=github&utm_medium=readme&utm_campaign=lite-launch) to hear when it launches.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to get started.

## License

MIT. See [LICENSE](LICENSE).
