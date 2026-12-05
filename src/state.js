// Shared, mutable 3D state. GSAP tweens these values; the R3F scene reads them every frame.
export const KEYS = {
  hero:     { x: 2.3,  y: 0.1,  rotX: 0.5,  rotY: 0,           rotZ: -0.28, scale: 1,    open: 1,    rain: 1 },
  manifesto:{ x: 3.4,  y: -0.6, rotX: 0.35, rotY: Math.PI,     rotZ: 0.35,  scale: 0.8,  open: 1,    rain: 1 },
  how:      { x: 3.6,  y: 1.5,  rotX: 0.2,  rotY: Math.PI * 2, rotZ: -0.2,  scale: 0.5,  open: 1,    rain: 0.85 },
  pricing:  { x: -3.7, y: 0.4,  rotX: 0,    rotY: Math.PI * 3, rotZ: 0.55,  scale: 0.8,  open: 0.06, rain: 0.45 },
  stations: { x: 3.7,  y: 1.7,  rotX: 0.25, rotY: Math.PI * 4, rotZ: -0.3,  scale: 0.48, open: 1,    rain: 0.8 },
  why:      { x: -3.8, y: -1.2, rotX: 0.3,  rotY: Math.PI * 5, rotZ: 0.3,   scale: 0.6,  open: 1,    rain: 0.7 },
  cta:      { x: 1.5,  y: 5.5,  rotX: 0.1,  rotY: Math.PI * 7, rotZ: -0.6,  scale: 0.35, open: 0.06, rain: 0 },
}

export const S = {
  ...KEYS.hero,
  open: 0,
  rain: 0,
  // pointer (-1..1), written by a window listener
  mx: 0, my: 0,
  // umbrella canopy in world space, written by the umbrella each frame, read by the rain
  ux: 0, uy: 0, ur: 0, uh: 0,
}

export const app = { lenis: null }
