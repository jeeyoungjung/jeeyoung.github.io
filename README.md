# Jeeyoung Jung

Static portfolio rebuilt from the Framer Portfolio project. No build step is needed. Run `python3 -m http.server 4173` here and open http://localhost:4173/.

Edit the pages directly in their respective index.html files. Shared presentation and interactions live in site.css and site.js. Use relative paths so the site also works under a GitHub Pages project URL. Serve this directory with GitHub Pages from the desired branch root. No custom domain is configured.

## Migration notes

- Includes all 16 non-draft page routes. The old homepages, style guide, and archive pages are marked noindex. A control character was removed from the archive slug. The colon in the original Elevating Design Systems article path was retained for existing links and may cause checkout problems on Windows.
- The writing index keeps the original external article link. The standalone article at writing/asked-chatgpt/ was outside the index in Framer.
- The page copy is a snapshot. Changes in Framer do not sync. The Blog collection was not used as a source for additional pages. Drafts are excluded.
- Fontshare serves Satoshi. Vimeo hosts the embedded videos. The résumé links to Dropbox.
- The grid layout and design system website carousels had empty slide references. Their slides and the legacy gallery groupings were inferred from the available artwork. Responsive spacing and interactions are recreated in CSS and JavaScript.

## Images and interactions

- `assets/projects/` groups work by company and project. The two video-preview.jpg files are local Vimeo posters shown while the players load or if embedding fails.
- `assets/writing/` groups illustrations by article. `assets/about/` holds profile and personal imagery. `assets/archive/` contains older homepage artwork.
- Project notes stay alongside the artwork on desktop and stack above it at tablet and phone widths. Galleries support swiping, dragging, buttons and arrow keys. Click an image or press Enter to enlarge it and Escape to close it.
- Reduced motion disables smooth scrolling and entrance animations and requests paused video playback.
