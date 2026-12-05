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

Station locations and the prices mentioned in the copy are placeholders.
