# Krisna Adji — robotics & automation

A handheld project console, a searchable gallery of 12 projects, and an interactive Three.js robot arm. The original scratch repository is preserved in git history.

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

- Swipe the screen, pick a thumbnail, or use the D-pad or left/right arrow keys. Open the console screen for the full capture, desktop and phone views where available, and links.
- In About, the 3D arm follows the same selection. Select the orange block or the project name to open details. Focus the canvas and use arrow keys to navigate, then Enter/Space to open details.
- Drag to orbit, focus the arm to zoom with a mouse wheel, or use the zoom and reset buttons. Pause suspends idle motion. Reduced motion disables idle and project-change animation by default.
- Browse the screenshot grid or switch to the compact index. Both work without WebGL, even if the scene import fails or the graphics context is lost.
- Search by title, repository name, description, category, or technology. Search, category, and technology filters combine, with a visible result count.
- Project details use a native modal dialog with Escape, mobile/browser Back, focus containment, and focus restoration. Reduced-motion preferences disable automatic rotation.
- Live-project links are shown only when verified in source or deployment configuration. Private repositories show an access-required label rather than a dead source link; sign-in-required apps are labeled.

## Content and design

`src/projects.ts` is a static selection, excluding this portfolio and Budget Tracker. Store desktop captures in `public/screens/<id>.webp` (16:10) and optional mobile ones in `public/screens/<id>-phone.webp` (390:844). Set `phone: true` for projects with both. Provide a short alternative text and caption for each entry.

These files are public. Use fresh sessions or local demos with sample data, never personal records or private code. The workshop capture comes from Godot's scripted playthrough; Daily Games uses a seeded puzzle. Finance Dashboard and Stock Recommendation use their actual interfaces with sample responses. Finance Bot shows sample output, Sehati its public page, and Momo Demo its README because there is no app.

The KA-01 is an original procedural model built in `src/arm.ts`. The shoulder and elbow drive the wrist, which counter-rotates to keep the payload level. `public/robot.webp` is a transparent render of the same model with a generic KA block for loading and unsupported devices. Public Sans is bundled locally under the SIL Open Font License. The 3D renderer is lazy-loaded after a WebGL capability check and stops drawing offscreen or when motion settles.

## Deploy

The production output is static and can be hosted on any HTTPS static host. `npm start` serves the production build on `0.0.0.0:4173` for a Devin App. A Devin App remains available while its managing session exists; archiving the session takes it offline. A public static host can serve `dist/` independently.

GitHub Actions runs the catalog tests and production build for pushes and pull requests. No pre-commit hooks were present in the original repository.
