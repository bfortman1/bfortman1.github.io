# Ampersand-Interactive

Source for [www.ampersand-interactive.com](https://www.ampersand-interactive.com), served by GitHub Pages from `docs/`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` | Builds to `docs/` (and copies `404.html` for client-side routing) |
| `npm run preview` | Serves the built `docs/` locally |
| `npm run lint` | ESLint |
| `npm run images` | Regenerates `public/og-image.png` and `public/apple-touch-icon.png` from `scripts/images/*.html` (needs Chrome/Chromium; set `CHROME=/path/to/chrome` if it isn't on your PATH) |

## Structure

- `src/content/` holds the editable content: `products.json` (products), `lab.json` (Lab experiments) and `site.js` (navigation and principles).
- `src/art/` holds the original artwork: the ampersand mark (`ampersand.js`) and the Lab illustrations (`LabArt.jsx`).
- `src/lib/` holds the no-dependency motion toolkit (`motion.js`), hooks (`hooks.js`) and theme handling (`theme.js`).
- `src/components/`, `src/pages/`: UI.
- `public/test-games/` holds the Lab games, served as-is.

## Theme

The site follows the visitor's system light/dark setting by default. The switch in the header and footer stores an override in `localStorage` (`ai-theme`), and an inline script in `index.html` applies it before first paint.

## Adding a Lab experiment

1. Put the build in `public/test-games/<folder>/`.
2. Add an entry to `src/content/lab.json`.
3. Optionally add an illustration to `src/art/LabArt.jsx` and register it in `src/art/labArtMap.js`.
