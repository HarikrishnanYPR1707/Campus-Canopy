# Campus Canopy: umbrella borrowing for Strathclyde students

Landing page built with React, Three.js (React Three Fiber), GSAP + ScrollTrigger and Lenis.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```
Outputs a single self-contained file at `dist/index.html` that opens directly in a browser.

## Where to change things
- Stations, FAQ: `src/data.js`
- 3D umbrella position per section: `KEYS` in `src/state.js`
- 3D scene (umbrella, rain, droplets): `src/components/Scene.jsx`
- Page sections: `src/components/Sections.jsx`
- Map modal: `src/components/StationModal.jsx`
- Scroll animations: `src/App.jsx`

Station locations are placeholders.

## Borrowing system (demo)

| Link | What it is |
| --- | --- |
| `#/app` | Student app: sign in with the 9-digit student ID, scan a station QR (or type its code, e.g. `CC-TIC`), borrow, return at any station |
| `#/s/<station>` | What each station QR opens, e.g. `#/s/tic` |
| `#/admin` | Staff list: umbrellas out now (with student ID), station stock, full history |
| `#/admin/qr` | Printable QR code for every station |

Rules: one umbrella per student at a time, 10 docks per station, 6 umbrellas per station to start (CC-001 to CC-048).

All records are kept in the browser's localStorage (`src/system/store.js`), so they are not shared between devices. Replace that file with calls to a real server before using it for real.
