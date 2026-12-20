# Krisna Adji Syahputra, Software Engineer

A handheld project console, a searchable gallery of 12 projects, and an interactive Three.js rover. The original scratch repository is preserved in git history.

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

- Swipe the console, pick a thumbnail, or use the D-pad or left/right arrow keys. Open a project to browse its screenshots by swiping, clicking the arrows or pressing left/right. Switch between desktop and phone where available, or open the current capture at full size.
- In About, the 3D rover follows the same selection. Select the rover or the project name to open details. Focus the canvas and use arrow keys to navigate, then Enter/Space to open details.
- Drag to orbit, focus the rover to zoom with a mouse wheel, or use the zoom and reset buttons. Pause suspends idle motion. Reduced motion disables idle and project-change animation by default.
- Browse the screenshot grid or switch to the compact index. Both work without WebGL, even if the scene import fails or the graphics context is lost.
- Search by title, repository name, description, category, or technology. Search, category, and technology filters combine, with a visible result count.
- Project details fit the viewport without scrolling in a native dialog with Escape, mobile/browser Back, focus containment, and focus restoration. Lenis eases wheel scrolling, touch momentum and section links outside the dialog unless reduced motion is active. Horizontal gestures and pinch zoom stay native.
- Live-project links are shown only when verified in source or deployment configuration. Private repositories show an access-required label rather than a dead source link; sign-in-required apps are labeled.

## Content and design

`src/projects.ts` starts with Sehati and Loop Lab and ends with the two games, excluding this portfolio and Budget Tracker. Each project's ordered `screens` list includes a unique ID, alternative text and caption per view. The first screen uses the project ID and doubles as the cover. Store desktop captures in `public/screens/<id>.webp` (16:10). For projects with `phone: true`, include `public/screens/<id>-phone.webp` (390:844) for every screen.

These files are public. Use fresh sessions or local demos with sample data, never personal records or private code. The workshop captures come from Godot's scripted playthrough; Daily Games uses a seeded puzzle. Finance Dashboard and Sehati use their actual interfaces with sample responses. Stock Recommendation shows the React research desk and source drawer with its synthetic test case. Sehati also shows its public landing page. Finance Bot shows sample output and a help excerpt.

The four-wheel rover is a procedural model built in `src/rover.ts`. Its front display shows the project number. `public/rover.webp` is a transparent render with a blank display for loading and unsupported devices. Public Sans is bundled locally under the SIL Open Font License. The 3D renderer is lazy-loaded after a WebGL capability check and stops drawing offscreen or when motion settles.

## Deploy

The production output is static and can be hosted on any HTTPS static host. `npm start` serves the production build on `0.0.0.0:4173` for a Devin App. A Devin App remains available while its managing session exists; archiving the session takes it offline. A public static host can serve `dist/` independently.

GitHub Actions runs the catalog tests and production build for pushes and pull requests. No pre-commit hooks were present in the original repository.
