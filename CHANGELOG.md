# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] - 2026-11-28

### Added

- Brand system: one config file (`src/brand/brand.config.ts`) and a generator (`pnpm brand:build`) for CSS tokens, favicons, logos and the `<head>` block.
- System, light and dark theme with a toggle and a pre-paint script, so there is no flash on load.
- New logo, favicon and app icons.
- `viewport.setChrome` command for workspace and selection colours.
- `brand:build` and `brand:check` scripts, and a CI check that fails when generated brand files are stale.

### Changed

- App header shows the logo.
- Colour palette moved from `src/app/styles.css` to generated tokens.
- `src/constants/links.ts` removed. Links are now in `mBrand.links`.

## [1.0.1] - 2026-11-23

### Added

- End-to-end test that checks the header's Website and Pro waitlist links.

### Changed

- README links line includes the website and the Pro waitlist, and the Kanvaskit Pro section links to the waitlist.
- Demo app header has Website and Pro waitlist links next to the zoom controls.

## [1.0.0] - 2026-11-22

### Added

- Editor core: plugin system, typed command registry, typed event bus, per-editor Zustand store, versioned scene document with Zod validation and migrations.
- React bindings: `EditorProvider`, `useEditor`, `useEditorStore`, `useCommand`.
- Viewport: artboard with presets and custom size, background color, zoom (buttons, wheel, keyboard, fit), pan with Space+drag or middle mouse.
- Objects: text, rectangle, ellipse, image from file or URL.
- Arrange: delete, duplicate, group and ungroup, bring forward, send backward, to front, to back, nudge with arrow keys.
- Keyboard shortcuts with a replaceable keymap.
- Layers panel: select, rename, lock, hide, reorder.
- Export to PNG cropped to the artboard; save and load scenes as JSON.
- Demo app.
