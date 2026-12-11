# Hari Bhandari · Portfolio

Source for [haribhandari.me](https://haribhandari.me): software engineering, AI safety research and selected work.

Built with Gatsby 5, React 18 and styled-components. The terrain animation on the home and research pages is
hand-written WebGL (about 5 KB gzipped), loaded only when the browser is idle and paused whenever it is off-screen.

## Run locally

Requires Node 20 or 22 (see `.nvmrc`).

```bash
npm install
npm run develop      # http://localhost:3000
npm run build        # production build into public/
npm run serve        # serve the production build
```

## Editing content

All copy lives in `src/content/`, so most updates need no code changes.

| File                | What it holds                                                           |
| ------------------- | ----------------------------------------------------------------------- |
| `profile.json`      | Headline, introduction, metrics, about text, education, links           |
| `experience.json`   | Roles and dates, responsibilities                                       |
| `projects.json`     | Case studies (with architecture diagrams), more work, archive           |
| `research.json`     | SafeScout (aim, research questions, approach, evaluation), publications |
| `log.json`          | Research log entries shown at `/log/` and in the `/log.xml` feed        |
| `integrations.json` | External services integrated at Dashing, grouped by category            |
| `skills.json`       | Skills grouped by how they are used                                     |

Each featured project gets its own page at `/projects/<slug>/`. Its `diagram` is a small grid of nodes and edges,
rendered as SVG by `src/components/Diagram.js`.

### Adding a research log entry

Add an object to the top of `entries` in `src/content/log.json` (newest first) and update `updated`:

```json
{
  "date": "2027-01-15",
  "tag": "Data",
  "rq": ["RQ1"],
  "title": "Short, plain title",
  "body": "What was done and what it showed. Say so if there are no results yet.",
  "points": ["Optional detail"],
  "links": []
}
```

`tag` must be one of the `tags` in the same file. The stage of each research question on the log page is set by
`stageOf` in `src/pages/log.js`.

Before publishing, run:

```bash
npm run check:content            # structure and house style (no em dashes)
npm run check:content -- --links # also checks every external link and DOI
```

## Structure

```
src/
  content/        JSON content
  components/     Layout, navigation, cards, diagrams, research components
  components/scene/  WebGL terrain scene and its lazy-loading wrapper
  hooks/motion.js Scroll reveal, scroll progress, in-view, pointer tilt, reduced-motion helpers
  pages/          Home, research, log, projects, experience, about, contact, 404
  templates/      Case study page
  styles/         Global styles and theme tokens (dark and light)
scripts/
  make-assets.mjs   Regenerates the favicon and Open Graph image
  check-content.mjs Content checks
```

## Motion and accessibility

- Motion lives in `src/components/motion.js` (reading progress bar, count-up numbers, word-by-word headlines,
  marquee) and `src/hooks/motion.js`. The SafeScout figure and integrations hub auto-play only while on screen and
  stop as soon as the reader takes control.
- Animations are short, eased and transform or opacity based. With `prefers-reduced-motion`, scroll reveals and
  tilts are disabled and the terrain renders as a single still frame.
- Light and dark themes follow the system setting, with a toggle that is remembered.
- Semantic landmarks, a skip link, visible focus styles and keyboard-operable navigation throughout.
