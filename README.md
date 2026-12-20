# Krisna Adji — robotics & automation

A personal portfolio with an interactive Three.js robot arm, a searchable gallery of all 14 GitHub repositories, and accessible project details. The original scratch repository is preserved in git history.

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

- Use the arrows underneath the arm to cycle through all 14 projects. Select the orange block or the project name to open details. Focus the canvas and use arrow keys to navigate, then Enter/Space to open details.
- Drag to orbit, focus the arm to zoom with a mouse wheel, or use the zoom and reset buttons. Pause suspends idle motion. Reduced motion disables idle and project-change animation by default.
- Browse the project index or switch to an illustrated grid. Both are available without WebGL, including if the dynamic scene import fails or the graphics context is lost.
- Search by title, repository name, description, category, or technology. Search, category, and technology filters combine, with a visible result count.
- Project details use a native modal dialog with Escape, mobile/browser Back, focus containment, and focus restoration. Reduced-motion preferences disable automatic rotation.
- Live-project links are shown only when verified in source or deployment configuration. Private repositories show an access-required label rather than a dead source link; sign-in-required apps are labeled. Momo is README-only, Budget Tracker is an unfinished auth-only prototype, and the portfolio source links to this pull request until merge.

## Content and design

`src/projects.ts` is an intentionally static, curated snapshot of the 14 repositories available on 19 December 2026. Update it when projects change; it does not call the GitHub API at runtime or embed credentials. Only high-level project descriptions are included, never private source code or user records. The portfolio repository itself is public, so these selected descriptions are public too.

The KA-01 is an original procedural model built in `src/arm.ts`. The shoulder and elbow drive the wrist, which counter-rotates to keep the payload level. `public/robot.webp` is a transparent render of the same model with a generic KA block for loading and unsupported devices. DM Sans is bundled locally. The 3D renderer is lazy-loaded after a WebGL capability check and stops drawing offscreen or when motion settles.

## Deploy

The production output is static and can be hosted on any HTTPS static host. `npm start` serves the production build on `0.0.0.0:4173` for a Devin App. A Devin App remains available while its managing session exists; archiving the session takes it offline. A public static host can serve `dist/` independently.

GitHub Actions runs the catalog tests and production build for pushes and pull requests. No pre-commit hooks were present in the original repository.
