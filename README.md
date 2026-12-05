# Microeconomics review library

Personal study notes for the three-course PhD microeconomics sequence.

## Read the site

Use **Settings → Pages → Visit site**. The project is published from `main`, root directory, as static HTML. All local links are relative to the site so changing the repository name does not require editing paths.

## Organization

- `index.html`: home and course index.
- `courses/micro-1/`, `courses/micro-2/`, `courses/micro-3/`: individual course pages.
- `courses/micro-1/psets/`: Problem Sets category index, with each assignment in its own subdirectory (`ps1/`, `ps2/`; `ps3` is pending in the catalog). Each published assignment has an index and one HTML file per completed question.
- `courses/micro-1/lectures/`: lecture index and independent, source-grounded session pages; Session 15 is the first pilot. Page-specific interactive scripts live next to the corresponding lecture.
- Future course-specific lecture notes, mathematical notes, and assignment pages belong under the corresponding course (e.g. `lectures/`, `math/`, `psets/`).
- `assets/site.css` and `assets/site.js`: shared layout, theme, navigation and interactions.
- `assets/catalog.js`: curriculum catalog; course groups may contain nested groups (e.g. Problem Sets contains individual assignments), and leaf groups contain questions or lecture sessions. Add a new item here when adding its page. Mark unfinished items as pending without a path.
- `.nojekyll`: use the repository as a static site without Jekyll.

Each completed question should integrate the original discussion, essential derivations, and oral-exam preparation. Use MathJax for equations and embedded SVG or course-specific figure assets for illustrations. Keep question content separate from shared layout. Preserve existing pages when appending new notes.

## Teaching and authoring protocol

For a new explanation, note, or review, start with [AGENTS.md](AGENTS.md) (current teaching requirements), then read [TEACHING_EXAMPLES.md](TEACHING_EXAMPLES.md) (calibration examples) and [TEACHING_REVIEW.md](TEACHING_REVIEW.md) (review and fresh-conversation test protocol). The goal is to teach how assumptions become useful mathematical information and how a solution is discovered, not merely reproduce a finished proof. These files apply to all three courses and to explanations in chat as well as website authoring. They do not imply that an ordinary chat automatically loads repository files.

## Material storage

Google Drive holds original course files, PDFs, and private working documents; this public repository holds independently written study notes and web-ready assets. Do not commit private data or unlicensed course materials. Cross-link only documents intended for the corresponding audience; never change Drive sharing permissions merely to publish a note.

GitHub commits version the site. Review the Actions page if an update has not deployed. No local build command is required. MathJax is loaded from a CDN, so online access is needed for formulas to render.
