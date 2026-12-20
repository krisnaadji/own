# Krisna Adji — a universe of ideas

A personal portfolio with an interactive Three.js project universe, a searchable gallery of all 14 GitHub repositories, and accessible project details. The original scratch repository is preserved in git history.

## Run

Node.js 22.12+ (Node.js 24 recommended) and npm. No environment variables, accounts, API tokens, or backend are required.

```sh
npm install
npm run dev
```

```sh
npm test       # catalog coverage and search/filter behavior
npm run check  # TypeScript
npm run build  # production bundle in dist/
npm start      # production preview at http://localhost:4173
```

## Explore

- Drag the 3D universe to orbit; hover or select a cube to inspect a project. Focus the canvas and use arrow keys to navigate, then Enter/Space to open details. Pause stops drawing once the camera settles; zoom, drag, or resume wakes it. Mouse-wheel zoom is scoped to the canvas. Switching Index/3D preserves the camera.
- The universe's **Index** view provides a keyboard-accessible alternative to selecting 3D cubes. The full gallery works without WebGL and remains available if the 3D module cannot load.
- Search by title, repository name, description, category, or technology. Search, category, and technology filters combine, with a visible result count.
- Project details use a native modal dialog with Escape, mobile/browser Back, focus containment, and focus restoration. Reduced-motion preferences disable automatic rotation.
- Live-project links are shown only when verified in source or deployment configuration. Private repositories show an access-required label rather than a dead source link; sign-in-required apps are labeled. Momo is README-only, Budget Tracker is an unfinished auth-only prototype, and the portfolio source links to this pull request until merge.

## Content and design

`src/projects.ts` is an intentionally static, curated snapshot of the 14 repositories available on 19 December 2026. Update it when projects change; it does not call the GitHub API at runtime or embed credentials. Only high-level project descriptions are included, never private source code or user records. The portfolio repository itself is public, so these selected descriptions are public too.

Personal **campaign** styling uses a dark olive canvas, lime accent, geometric headings, and custom project illustrations (not screenshots). No existing personal brand system was available. Fonts are bundled locally. Controls are native HTML elements with local styles. Three.js is lazy-loaded only after a WebGL capability check; unsupported devices start in the Index, and context loss switches there automatically. The gallery does not depend on WebGL.

## Deploy

The production output is static and can be hosted on any HTTPS static host. `npm start` serves the production build on `0.0.0.0:4173` for a Devin App. A Devin App remains available while its managing session exists; archiving the session takes it offline. A public static host can serve `dist/` independently.

GitHub Actions runs the catalog tests and production build for pushes and pull requests. No pre-commit hooks were present in the original repository.
