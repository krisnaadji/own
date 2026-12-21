# Krisna Adji Syahputra, Software Engineer

An interactive 3D workbench with 12 project disks, screenshot galleries and a scroll-driven About section.

## Run

Node.js 22.12+ (Node.js 24 recommended) and npm. No environment variables, accounts, API tokens, or backend are required.

```sh
npm install
npm run dev
```

```sh
npm test       # catalog, navigation, gallery history, intros and scroll behavior
npm run check  # TypeScript
npm run build  # production bundle in dist/
npm start      # production preview at http://localhost:4173
```

For the layout regression check, run `npm run dev` and open `/tests/project-actions.html` on the dev server. It switches through every project at four viewport sizes and checks that the category, title, description and all three controls stay in place.

## Explore

- The intro plays once per tab session. Replay cycles through Cold boot, Rover run and Disk drive. Skip with the button, a key or a scroll.
- Select a disk, open the Projects index, swipe the workbench or use the left/right arrows. Click the monitor or View project to open a gallery. You can also drag a disk into the highlighted drive slot. Drop elsewhere or press Escape to cancel.
- Choose Message on the monitor to draft an email. Closing the composer keeps your draft until reload. Open email app hands the draft to your mail client for review and sending; the site does not send or store messages on a server.
- Swipe or use arrow keys to browse screenshots. Switch between desktop and phone where available, or expand a capture. Escape restores the gallery or closes it. Browser Back closes the dialog. Private repositories have no source link; sign-in-required sites are labeled.
- Scroll down to slide About over the desk and up to reverse it. The rover links to Own, and the contact section includes email, Copy and GitHub. Reduced motion skips the intros and uses normal document flow instead of the animated overlay.

## Content and design

`src/projects.ts` starts with Sehati and Loop Lab, includes Own and ends with the two games. Each project's ordered `screens` list includes a unique ID, alternative text and caption per view. The first screen uses the project ID and doubles as the cover. Store desktop captures in `public/screens/<id>.webp` (16:10). For projects with `phone: true`, include `public/screens/<id>-phone.webp` (390:844) for every screen.

These files are public. Use fresh sessions or local demos with sample data, never personal records or private code. The workshop captures come from Godot's scripted playthrough; Daily Games uses a seeded puzzle. Finance Dashboard and Sehati use their actual interfaces with sample responses. Stock Recommendation shows the React research desk and source drawer with its synthetic test case. Sehati also shows its public landing page. Finance Bot shows sample output and a help excerpt.

The camera uses the approved mockup’s pre-rendered WebP frames in `public/orbit` and a canvas, so the site needs no WebGL. Intro frames load only during playback. Own shows the Workbench with Sehati selected and the About panel on desktop and phone. Public Sans and Instrument Sans are bundled locally under the SIL Open Font License.

## Deploy

The production site is hosted at https://krisnaadji.pages.dev/ via Cloudflare Pages Direct Upload. Build the merged version and deploy the contents of `dist/`.

GitHub Actions runs the catalog tests and production build for pushes and pull requests. No pre-commit hooks were present in the original repository.
