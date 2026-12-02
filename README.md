# Microeconomics review library

Personal study notes for the three-course PhD microeconomics sequence.

## Read the site

Use **Settings → Pages → Visit site**. The project is published from `main`, root directory, as static HTML. All local links are relative to the site so changing the repository name does not require editing paths.

## Organization

- `index.html`: home and course index.
- `courses/micro-1/`, `courses/micro-2/`, `courses/micro-3/`: individual course pages.
- `courses/micro-1/psets/ps1/` and `courses/micro-1/psets/ps2/`: one question per HTML file plus an assignment index.
- `courses/micro-1/lectures/`: lecture index and independent, source-grounded session pages; Session 15 is the first pilot. Page-specific interactive scripts live next to the corresponding lecture.
- Future course-specific lecture notes, mathematical notes, and assignment pages belong under the corresponding course (e.g. `lectures/`, `math/`, `psets/`).
- `assets/site.css` and `assets/site.js`: shared layout, theme, navigation and interactions.
- `assets/catalog.js`: curriculum catalog; add a new item here when adding its page. Mark unfinished items as pending without a path.
- `.nojekyll`: use the repository as a static site without Jekyll.

Each completed question should integrate the original discussion, essential derivations, and oral-exam preparation. Use MathJax for equations and embedded SVG or course-specific figure assets for illustrations. Keep question content separate from shared layout. Preserve existing pages when appending new notes.

## Material storage

Google Drive holds original course files, PDFs, and private working documents; this public repository holds independently written study notes and web-ready assets. Do not commit private data or unlicensed course materials. Cross-link only documents intended for the corresponding audience; never change Drive sharing permissions merely to publish a note.

GitHub commits version the site. Review the Actions page if an update has not deployed. No local build command is required. MathJax is loaded from a CDN, so online access is needed for formulas to render.
