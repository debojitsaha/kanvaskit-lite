# ADR-005: One brand config with generated artefacts

**Status:** Accepted
**Date:** 2026-11-28
**Deciders:** Debojit Saha

## Context

Brand values were spread across `src/app/styles.css`, `index.html`, the README and `src/constants`. Each place kept its own copy of colours, links and names, so they drifted apart.

The theme was light only. The CSS had a `.dark` class, but nothing in the app set it.

## Decision

- All brand values live in one Zod-validated config, `src/brand/brand.config.ts`.
- `pnpm brand:build` generates these files, and they are committed:
  - `src/brand/generated/tokens.css` (CSS variables and Tailwind 4 theme tokens)
  - `public/favicon.svg` and PNG app icons
  - `docs/media/logo-light.svg` and `docs/media/logo-dark.svg`
  - the `<head>` block in `index.html` (title, description, theme colour, favicon links, pre-paint theme script)
- React code uses a `Brand` compound component (`Brand.Logo`, `Brand.Icon`, `Brand.Wordmark`, `Brand.Name`), modelled on the compound component pattern.
- The active theme is set as a `data-theme` attribute on `<html>`. An inline script in `<head>` sets it before first paint.
- Fabric.js chrome (workspace and selection colours) is pushed through the `viewport.setChrome` command. The canvas cannot read CSS variables.
- CI runs `pnpm brand:check`, which fails when a generated file is stale or was edited by hand.
- The build fails if any text colour is below 4.5:1 contrast against its background (WCAG AA for normal text).

## Options Considered

### Option A: Config file and generator (chosen)

| Dimension     | Assessment                                                                        |
| ------------- | --------------------------------------------------------------------------------- |
| Complexity    | Medium. One generator script, one config schema and one CI check.                 |
| Reach         | High. CSS, favicons, README logos and the page `<head>` all come from one source. |
| Flash on load | None. The script in `<head>` sets the theme before first paint.                   |

**Pros:** One place to change the brand. Static assets (favicons, logos) stay in step with the CSS.
**Cons:** Generated files are committed, so every brand change needs a build and a commit. A drift check is needed in CI.

### Option B: CSS-only tokens

| Dimension  | Assessment                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------------- |
| Complexity | Low. One stylesheet with CSS variables.                                                                  |
| Reach      | Low. Favicons, README logos and the cover image cannot read CSS, so those values stay in separate files. |

**Pros:** Simple. No generator and no committed build output.
**Cons:** The same colours and names still have to be kept in sync by hand in every non-CSS place.

### Option C: Runtime theming through JavaScript objects

| Dimension     | Assessment                                                      |
| ------------- | --------------------------------------------------------------- |
| Complexity    | Medium. Theme objects and a provider in JavaScript.             |
| Reach         | Medium. Applies inside the app only. Produces no static assets. |
| Flash on load | Visible. The theme applies after JavaScript runs.               |

**Pros:** Theme switching is easy to write in code.
**Cons:** The page flashes on load. Favicons and README logos still need separate sources.

## Trade-off Analysis

Option A is the only option that covers every place the brand appears and avoids a flash on load. Its cost is a generator, committed output and a CI check. Option B is simpler but leaves the favicon, README and cover out of sync. Option C fails on load time and does not produce static assets.

## Consequences

- What becomes easier
  - Changing the brand in one file.
  - Keeping favicons, README logos and CSS in step.
  - Catching a hand-edited or stale generated file in CI.
- What becomes harder
  - Every brand change needs `pnpm brand:build` and a commit of the generated files.
  - PNG icons are not drift-checked. Rasterisation differs between machines, so `brand:check` skips them.
- What we'll revisit
  - The `site/` folder (on `main` only) will consume the same tokens later.
