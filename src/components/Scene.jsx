import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Float } from '@react-three/drei'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { S } from '../state'

/* ------------------------------------------------------------------ */
/* Procedural umbrella                                                 */
/* ------------------------------------------------------------------ */
const RIBS = 8
const SEG_S = 20 // along the rib
const SEG_U = 10 // across a panel
const RIB_LEN = 2.2
const LIFT = 1.15 // canopy top sits this far above the group origin

// Point on the canopy. s: 0 (top) → 1 (edge); u: 0 → 1 across a panel; phi: azimuth.
function canopyPoint(open, s, phi, u, out) {
  const a = THREE.MathUtils.lerp(0.09, 1.3, open)
  const droop = 0.38 * open
  const sag = Math.sin(Math.PI * u)
  const r = RIB_LEN * Math.sin(a) * s * (1 - 0.075 * sag * s * open)
  const y = -RIB_LEN * Math.cos(a) * s - droop * s * s + 0.07 * sag * s * open
  return out.set(Math.cos(phi) * r, y, Math.sin(phi) * r)
}

function makePanelGeometry() {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG_S + 1) * (SEG_U + 1) * 3), 3))
  const idx = []
  for (let i = 0; i < SEG_S; i++)
    for (let j = 0; j < SEG_U; j++) {
      const a = i * (SEG_U + 1) + j
      const b = a + SEG_U + 1
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  g.setIndex(idx)
  return g
}

function Umbrella() {
  const outer = useRef()
  const inner = useRef()
  const tips = useRef([])
  const lastOpen = useRef(-1)
  const tilt = useRef({ x: 0, z: 0 })
  const v = useMemo(() => new THREE.Vector3(), [])

  const panels = useMemo(() => Array.from({ length: RIBS }, makePanelGeometry), [])
  const mats = useMemo(() => {
    const base = { roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4, sheen: 0.25, envMapIntensity: 0.55, side: THREE.DoubleSide }
    return [
      new THREE.MeshPhysicalMaterial({ ...base, color: '#2F6BFF', sheenColor: new THREE.Color('#9DB9FF') }),
      new THREE.MeshPhysicalMaterial({ ...base, color: '#FFC93C', sheenColor: new THREE.Color('#FFF1C2') }),
    ]
  }, [])
  const handleMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#0E1A2B', roughness: 0.3, clearcoat: 1 }), [])
  const metalMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d9dde6', metalness: 1, roughness: 0.25 }), [])

  useEffect(() => () => { panels.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()) }, [panels, mats])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const open = THREE.MathUtils.clamp(S.open, 0, 1.2)

    // Rebuild canopy only when openness changes
    if (Math.abs(open - lastOpen.current) > 0.0005) {
      lastOpen.current = open
      for (let k = 0; k < RIBS; k++) {
        const pos = panels[k].attributes.position
        const phi0 = (k / RIBS) * Math.PI * 2
        const dphi = (Math.PI * 2) / RIBS
        let n = 0
        for (let i = 0; i <= SEG_S; i++)
          for (let j = 0; j <= SEG_U; j++) {
            const u = j / SEG_U
            canopyPoint(open, i / SEG_S, phi0 + u * dphi, u, v)
            pos.setXYZ(n++, v.x, v.y, v.z)
          }
        pos.needsUpdate = true
        panels[k].computeVertexNormals()
        canopyPoint(open, 1, phi0, 0, v)
        tips.current[k]?.position.copy(v)
      }
    }

    // Responsive placement
    const aspect = state.size.width / state.size.height
    const mobile = aspect < 0.9
    const xs = mobile ? 0.18 : Math.min(1, aspect / 1.65)
    const scale = S.scale * (mobile ? 0.55 : 1)
    const x = S.x * xs
    const y = S.y + (mobile ? 1.9 : 0) + Math.sin(t * 0.9) * 0.08

    // Pointer tilt (smoothed)
    const k = 1 - Math.pow(0.002, dt)
    tilt.current.x += (S.my * 0.25 - tilt.current.x) * k
    tilt.current.z += (-S.mx * 0.3 - tilt.current.z) * k

    const g = outer.current
    g.position.set(x, y, 0)
    g.scale.setScalar(scale)
    g.rotation.set(S.rotX + tilt.current.x, 0, S.rotZ + tilt.current.z + Math.sin(t * 0.6) * 0.04)
    inner.current.rotation.y = S.rotY + t * 0.18

    // Publish canopy footprint for the rain
    const a = THREE.MathUtils.lerp(0.09, 1.3, open)
    S.ux = x
    S.uy = y + LIFT * scale
    S.ur = RIB_LEN * Math.sin(a) * scale * 0.95
    S.uh = (RIB_LEN * Math.cos(a) + 0.38 * open) * scale
  })

  return (
    <group ref={outer}>
      <group ref={inner} position={[0, LIFT, 0]}>
        {panels.map((g, k) => (
          <mesh key={k} geometry={g} material={mats[k % 2]} castShadow />
        ))}
        {Array.from({ length: RIBS }, (_, k) => (
          <mesh key={k} ref={(m) => (tips.current[k] = m)} material={handleMat}>
            <sphereGeometry args={[0.045, 12, 12]} />
          </mesh>
        ))}
        {/* ferrule */}
        <mesh position={[0, 0.22, 0]} material={metalMat}>
          <coneGeometry args={[0.05, 0.42, 16]} />
        </mesh>
        {/* shaft */}
        <mesh position={[0, -1.35, 0]} material={metalMat}>
          <cylinderGeometry args={[0.032, 0.032, 2.75, 16]} />
        </mesh>
        {/* grip + J hook */}
        <mesh position={[0, -2.62, 0]} material={handleMat}>
          <cylinderGeometry args={[0.07, 0.07, 0.5, 20]} />
        </mesh>
        <mesh position={[0.24, -2.86, 0]} rotation={[0, 0, Math.PI]} material={handleMat}>
          <torusGeometry args={[0.24, 0.07, 16, 40, Math.PI]} />
        </mesh>
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Rain that the canopy actually blocks, with splashes                 */
/* ------------------------------------------------------------------ */
const DROPS = 1100
const SPLASH = 260
const BOX = { x: 11, yTop: 6.5, yBot: -6.5, zMin: -6, zMax: 2.5 }
const WIND = 0.16

function Rain() {
  const drops = useRef()
  const splash = useRef()
  const m = useMemo(() => new THREE.Matrix4(), [])
  const q = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, WIND)), [])
  const one = useMemo(() => new THREE.Vector3(1, 1, 1), [])
  const p = useMemo(() => new THREE.Vector3(), [])
  const sc = useMemo(() => new THREE.Vector3(), [])
  const qi = useMemo(() => new THREE.Quaternion(), [])

  const D = useMemo(() => {
    const a = { x: new Float32Array(DROPS), y: new Float32Array(DROPS), z: new Float32Array(DROPS), v: new Float32Array(DROPS) }
    for (let i = 0; i < DROPS; i++) {
      a.x[i] = (Math.random() * 2 - 1) * BOX.x
      a.y[i] = THREE.MathUtils.randFloat(BOX.yBot, BOX.yTop)
      a.z[i] = THREE.MathUtils.randFloat(BOX.zMin, BOX.zMax)
      a.v[i] = THREE.MathUtils.randFloat(9, 14)
    }
    return a
  }, [])
  const P = useMemo(() => ({
    x: new Float32Array(SPLASH), y: new Float32Array(SPLASH), z: new Float32Array(SPLASH),
    vx: new Float32Array(SPLASH), vy: new Float32Array(SPLASH), vz: new Float32Array(SPLASH),
    life: new Float32Array(SPLASH), next: 0,
  }), [])

  const spawnSplash = (x, y, z) => {
    for (let n = 0; n < 3; n++) {
      const i = P.next
      P.next = (P.next + 1) % SPLASH
      const ang = Math.random() * Math.PI * 2
      const sp = THREE.MathUtils.randFloat(0.6, 1.6)
      P.x[i] = x; P.y[i] = y; P.z[i] = z
      P.vx[i] = Math.cos(ang) * sp; P.vz[i] = Math.sin(ang) * sp
      P.vy[i] = THREE.MathUtils.randFloat(1.2, 2.6)
      P.life[i] = 1
    }
  }

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30)
    const count = Math.floor(DROPS * THREE.MathUtils.clamp(S.rain, 0, 1))
    drops.current.count = count
    const r2 = S.ur * S.ur

    for (let i = 0; i < count; i++) {
      const prevY = D.y[i]
      D.y[i] -= D.v[i] * dt
      D.x[i] -= D.v[i] * WIND * dt
      // Canopy collision (only for drops near the umbrella's depth)
      const dx = D.x[i] - S.ux
      const dz = D.z[i]
      const d2 = dx * dx + dz * dz
      if (S.ur > 0.3 && d2 < r2) {
        const surf = S.uy - S.uh * (d2 / r2) // approximate dome surface
        if (prevY >= surf && D.y[i] < surf) {
          if (dz > -1.2 && Math.random() < 0.6) spawnSplash(D.x[i], surf, D.z[i])
          D.y[i] = BOX.yTop + Math.random() * 2
          D.x[i] = (Math.random() * 2 - 1) * BOX.x
        }
      }
      if (D.y[i] < BOX.yBot) {
        D.y[i] = BOX.yTop + Math.random() * 2
        D.x[i] = (Math.random() * 2 - 1) * BOX.x
      }
      p.set(D.x[i], D.y[i], D.z[i])
      m.compose(p, q, one)
      drops.current.setMatrixAt(i, m)
    }
    drops.current.instanceMatrix.needsUpdate = true

    for (let i = 0; i < SPLASH; i++) {
      if (P.life[i] > 0) {
        P.life[i] -= dt * 2.2
        P.vy[i] -= 9 * dt
        P.x[i] += P.vx[i] * dt; P.y[i] += P.vy[i] * dt; P.z[i] += P.vz[i] * dt
      }
      const s = Math.max(P.life[i], 0)
      p.set(P.x[i], P.y[i], P.z[i])
      sc.setScalar(s)
      m.compose(p, qi, sc)
      splash.current.setMatrixAt(i, m)
    }
    splash.current.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <instancedMesh ref={drops} args={[null, null, DROPS]} frustumCulled={false}>
        <boxGeometry args={[0.012, 0.34, 0.012]} />
        <meshBasicMaterial color="#4F7FEA" transparent opacity={0.5} depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={splash} args={[null, null, SPLASH]} frustumCulled={false}>
        <sphereGeometry args={[0.028, 6, 6]} />
        <meshBasicMaterial color="#6E97F2" transparent opacity={0.85} depthWrite={false} />
      </instancedMesh>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Glass water droplets                                                */
/* ------------------------------------------------------------------ */
function useDropGeometry() {
  return useMemo(() => {
    const pts = []
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * Math.PI
      pts.push(new THREE.Vector2(Math.sin(t) * Math.sin(t / 2) * 0.9, Math.cos(t) * 1.05))
    }
    return new THREE.LatheGeometry(pts, 48)
  }, [])
}

const DROPLETS = [
  [-4.6, 2.2, -2.5, 0.55, 0.2], [-2.6, -2.4, -1.5, 0.38, -0.3], [5.3, -2.6, -3, 0.6, 0.25],
  [0.6, 2.9, -4, 0.42, -0.15], [-6.2, -0.6, -4, 0.7, 0.1], [6.4, 2.4, -5, 0.5, -0.2],
]

function Droplets() {
  const geo = useDropGeometry()
  const group = useRef()
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#dfe9ff', transmission: 1, thickness: 1.2, roughness: 0.04, ior: 1.33,
    clearcoat: 1, attenuationColor: new THREE.Color('#9db9ff'), attenuationDistance: 2.5,
  }), [])
  useFrame(() => {
    // gentle parallax with page scroll
    const y = (window.scrollY || 0) / window.innerHeight
    group.current.position.y = y * 1.2
    group.current.rotation.z = Math.sin(y * 0.8) * 0.08
  })
  return (
    <group ref={group}>
      {DROPLETS.map(([x, y, z, s, r], i) => (
        <Float key={i} speed={1.4 + i * 0.2} rotationIntensity={0.6} floatIntensity={1.4}>
          <mesh geometry={geo} material={mat} position={[x, y, z]} scale={s} rotation={[0, 0, r]} />
        </Float>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
export default function Scene() {
  useEffect(() => {
    const onMove = (e) => {
      S.mx = (e.clientX / window.innerWidth) * 2 - 1
      S.my = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div className="scene" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 9], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 6, 5]} intensity={2.2} color="#fff6e0" />
        <directionalLight position={[-5, -2, 3]} intensity={0.7} color="#cfe0ff" />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 5, -5]} scale={[12, 3, 1]} />
          <Lightformer form="rect" intensity={2} color="#FFE29A" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={2} color="#BFD2FF" position={[6, 0, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer form="circle" intensity={4} position={[0, 2, 6]} scale={3} />
        </Environment>
        <Droplets />
        <Umbrella />
        <Rain />
      </Canvas>
    </div>
  )
}
