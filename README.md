# Jeeyoung Design System

Astro builds a static portfolio. The Lab uses a React island. Other pages use native HTML, CSS and browser APIs. The system borrows the separation of theme, token and component responsibilities from Astryx. There is no Astryx runtime dependency.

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

1. Set shared spacing, radius and timing values in `src/system/tokens.json` using DTCG dimension and duration values.
2. Map semantic colors for every theme in `src/system/theme.ts`. Use ink for text, muted for secondary text, accent for links and signal for non-text highlights.
3. Use the component aliases in `src/styles/site.css` for buttons, cards and interactive states. Extend the shared Layout, Heading, ProjectCard, Icon and Entries components before adding page-specific variants.
4. Check the live preview and contrast inspector at `/lab/`. Preferences use local storage key `jds-v1`. Reset returns to defaults. Operating-system reduced motion takes priority.

The original Framer migration remains on the portfolio-framer branch.
