# Jeeyoung Design System

Astro builds a static portfolio. Settings uses a React island. Other pages use native HTML, CSS and browser APIs. The system borrows the separation of theme, token and component responsibilities from Astryx. There is no Astryx runtime dependency.

## Run and verify

Use Node 24 and npm. Install with `npm ci` and run `npm run dev`. Run `npm run check` for TypeScript and Astro diagnostics. Run `npm run build` before `npm run preview`.

For browser tests, run `npx playwright install chromium` once, then `npm test`. Alternatively set CHROMIUM_PATH to an existing Chromium executable. The tests block third-party video requests and exercise local content, navigation, settings, gallery controls and accessibility.

## Build paths

- For a root domain, run `npm run build`.
- For the current GitHub project path, run `SITE_BASE=/jeeyoung.github.io npm run build`. Use the same SITE_BASE for preview and tests.
- Serve the contents of `dist/`, including .nojekyll. Publishing and custom domains are managed separately from the source branch.

## Edit the portfolio

- Edit project order and summaries in `src/projects.ts`. Each ID has an HTML fragment in `src/content/work/`. Shared employer context lives in c3-ai.html and webex.html.
- Article metadata comes from `src/content/writing.json`. Each slug has one matching HTML fragment under `src/content/writing/`. The original article dates take precedence over the old writing index.
- Keep hand-authored fragments trusted. The Content component inserts them as HTML and expands @base/ for project-relative routes. Assets live under `public/assets/`.
- The original homepage galleries for the grid and design system website used inferred slide groupings. Images and posters are local. The videos still use Vimeo.

## Design system

1. Define primitive colors, typography, spacing, corners, timing and control sizes in `src/system/tokens.json`.
2. Map primitives to Light and Dark roles in `src/system/theme.ts`. Use International Orange (`#FF4F00`) for the primary action with dark text. Links and focus rings use a shade selected for each background.
3. Reuse component tokens for buttons, cards, dividers, selection and focus. Add shared variants to `src/system/preferences.ts` and test both themes.
4. Use `/settings/` to try theme, text size, spacing and corners. Select a swatch to inspect its value. Preferences use local storage key `jds-v2`. Motion follows the operating system.

The original Framer migration remains on the portfolio-framer branch.

### Typography

The portfolio serves Futuriora from `src/fonts/Futuriora.woff2`. Astro fingerprints this file and uses the same URL for the preload and the font face. Set the width in `src/system/tokens.json` under `type.width` (106% by default, available range 100–118%). Weight tokens use the same variable font. Geist Mono remains in use for labels and code. Check the type specimen under Settings and the weight samples under Foundations when updating the file.

### Settings reference

Settings opens on the appearance controls. Link to a panel with `/settings/#foundations`, `#tokens`, `#themes`, `#components` or `#accessibility`. Arrow keys, Home and End move between tabs. The tab name determines the fragment, so keep links in sync if a tab changes.

- **Token flow** — `tokens.json` defines raw values. In `theme.ts`, `themes` maps color roles, `roles` provides shared aliases and `overrides` maps settings to semantic values. The `components` object declares component properties. For example, `--button-bg` uses `--action`, which uses `--accent`. Settings builds its searchable reference from these same exports.
- **Adding examples** — Put a production component inside `Example.astro` in `src/pages/settings.astro`. Provide usage guidance, token names and a short code sample. Examples show the relevant markup and assume the site's CSS and handlers. The project filters are local to the example. Only the site preferences persist.
- **Verification** — Run the build and browser tests after adding a panel. Check the new page at narrow and full widths. The contrast table calculates WCAG relative luminance from opaque six-digit hex colors. It covers the listed text pairs only. Test focus, images and overlays separately.

### Settings coverage

Light is the default and Reset restores it. An explicit choice in `jds-v2` persists across pages. `/lab/` collects design patterns, interactive prototypes and case study slides. Legacy Settings tab fragments on that route still forward to `/settings/`.

The Components panel shares Astro components with the home, project and writing pages. Gallery, comparison, video and summary examples read the corresponding HTML between paired `<!--sample:name-->` markers in the original project fragments. Keep both markers around the intended block when editing those fragments. The build checks each marked example. The example video waits for Load video before contacting Vimeo.
