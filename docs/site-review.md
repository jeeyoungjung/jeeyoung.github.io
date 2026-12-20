# Portfolio review

The static introduction and large project cards give visitors a clear starting point. Keep the hero short. The biggest opportunity is to make the first screen of each project answer “What did Jeeyoung change?”

## Completed

Removed the shared navigation border in [site.css](../src/styles/site.css). A slightly heavier label marks the current page. The footer contains social links and a return to top link.

## First priority

### 1. Show project ownership before the cover

[AI Vision](../src/pages/work/[slug].astro) describes the product and lists a job title. The expandable “My role at C3 AI” below the cover describes broader team accomplishments. Webex uses the same pattern. A reader has to piece together which decisions belonged to Jeeyoung.

Replace each featured project's generic introduction with a short account of the user problem, Jeeyoung's decision and a verified result. Keep company context in the disclosure. For AI Vision, explain the choice behind bringing tracking and map controls together. Use a qualitative result if there is no project-specific metric.

**Check** — A reader can describe Jeeyoung's contribution to each of the four featured projects without opening a disclosure. Company-wide adoption numbers remain distinct from project results.

### 2. Serve smaller images to phones

At a 390px viewport, the homepage AI Vision card displayed a 2,800px source at 350 CSS pixels. The detail page displayed the same source at 322px. None of the 121 image placements across the build used `srcset`.

Start with [project cards](../src/components/ProjectCard.astro) and case covers. Generate multiple widths, specify sizes for the single and two-column layouts, and retain the full image for detailed inspection. Then apply the same pattern to article illustrations.

**Check** — Compare cold loads at 390px and 1440px. Record image transfer sizes and the selected source. Aim for a roughly 750–800px source for the 350px card at 2× density. Check that interface labels remain crisp.

## Next pass

| Area | Observation and recommended change | How to verify |
| --- | --- | --- |
| Navigation | Work links to a homepage fragment, so the [pathname check](../src/components/Layout.astro) misses it on project pages. Include the work route and use the current section state for nested pages. Increase the mobile home link's 15px hit height with padding. | Open a project directly and return to Selected work. Confirm Work is highlighted in both places and the name has a 44px touch area at 320px without wrapping. |
| Writing | The introduction starts with “I've never thought of myself as a strong writer” and occupies several lines on mobile. Try “Notes on design systems, accessibility, and leading design teams.” | Compare the first screen at 390px. The first two article titles should be visible with room to scan. |
| About and contact | The résumé and LinkedIn are easy to find on About. The footer lists LinkedIn and GitHub without indicating how to get in touch. Use “Contact on LinkedIn” if that is the preferred channel. | From the end of a case study, a visitor can identify a contact route without opening About. |
| Settings | The controls look like a component demo, but [preferences](../src/system/preferences.ts) persist across pages. Add one sentence near Reset explaining the scope and storage. | Change text size, navigate to Writing, reload, then reset in Settings. Confirm the default returns site-wide. |
| Sharing | Home, About, Writing and Settings share one description. The shared layout has no Open Graph preview image. Add distinct descriptions and use project covers for link previews. | Inspect each generated head and confirm absolute preview URLs resolve on the production domain before launch. |

## Review coverage

Reviewed the v2 build after the header change. Inspected Home, AI Vision, About, Writing, the ChatGPT article and Settings in Chromium at 390px and 1440px. The navigation bottom border computed to 0px in all 12 views. The build produced 20 pages. The local audit checked 115 assets and found none unused. All six Playwright tests passed, including page layout, interactions and automated accessibility checks.

Real-device testing, screen-reader navigation, external video playback and field performance remain unverified. Image dimensions indicate an optimization opportunity. They do not establish a measured loading delay.
