# Mihir Inamdar

My interactive portfolio, built with React, TypeScript, Three.js and Vite. A sculptural M made of 43 cobalt fins responds to touch and pointer movement, unfolds into silk on scroll and returns as a rosette at the end.

![Mihir Inamdar portfolio home with the interactive cobalt monogram](docs/home.png)

## Explore the work

- **VAYANI** · Follow a saree order from the storefront through checkout to order management.
- **ParkIt** · Inspect five simulated clients and step through ten rounds of federated learning.
- **Quiet Cut** · Select a code in a simulated recording and check the export for a missed copy.
- **ROUTEX** · Compare three network routes to Mumbai using sample round-trip times.
- **Intelligent Parking Systems** · Turn the pages of a visual guide to four themes from our survey manuscript.

![VAYANI project with a live storefront capture and a woven backdrop](docs/vayani.png)

The site uses native scrolling, reversible transitions, reduced-motion layouts and static alternatives when WebGL is unavailable. All fonts and assets are served locally.

## Development

Use Node 22.12+ and npm.

```sh
git clone https://github.com/mihirxyz/mihir-inamdar-portfolio.git
cd mihir-inamdar-portfolio
npm ci
npm run dev -- --host 127.0.0.1 --port 5187
```

Open [the local site](http://127.0.0.1:5187/). Run `npm run build` to generate the static site in `dist`, then `npm run preview` for a local production preview.

- `npm run typecheck` checks TypeScript.
- `npm run lint` checks the source and browser tests.
- `npm test` starts a temporary loopback server and runs the browser suite. It expects local Chrome. Set `CHROME_CHANNEL=msedge` for Edge. Set `PRODUCTION_TEST=1` after a build to test the generated site.
- `npm run measure` benchmarks the current build in local Chrome. See [the performance report](PERFORMANCE.md) for the full method, raw results and limitations.
- The tests exercise navigation, controls, scene transitions, reduced motion and WebGL fallback, and run axe on the default page. They do not visit external links.

## Implementation

- `src/art` contains the rounded fin geometry, studio shading and scroll transformations. A shared WebGL renderer moves between the opening and closing pieces. The three WebP posters in `public` are renders of the same geometry.
- `src/Projects.tsx` contains VAYANI and the project sequence. The storefront is a capture of [vayani.in](https://vayani.in). Checkout and admin views illustrate the workflow. The research, redaction and routing demos use explanatory graphics and simulated data.
- `src/Transitions.tsx` draws the four transitions between projects. Each frame is a function of the scroll position, so reversing the scroll retraces the drawing. Run `node scripts/silk.mjs` if you change the procedural fabric in the VAYANI backdrop.
- `src/Story.tsx` contains education, experience, skills, credentials and contact actions. The email address is shared through `src/ui.tsx`.
- Direct links use `#work`, `#parkit`, `#quiet-cut`, `#routex`, `#survey`, `#about` and `#contact`.
- Fonts and library notices are in `public/licenses`.

The storefront capture and project illustrations are included to document my work. See [third-party notices](public/licenses) for font and library licenses.
