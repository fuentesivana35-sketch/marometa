import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { COLOR } from '../catalogo.js'
import { LETRAS, E, CAJA, CAJA_E } from '../logo.js'

export { THREE, COLOR }

const cache = new Map()
const memo = (k, f) => cache.get(k) || cache.set(k, f()).get(k)

export const satin = (c) => memo('s' + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.3 }))
export const brillo = (c) => memo('g' + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 }))
// material propio (no compartido) para poder encenderlo
export const luzMat = (c, emisivo) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.34, clearcoat: 0.5, emissive: emisivo, emissiveIntensity: 0.06 })

function lienzo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  pintar(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}
let semilla = 7
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647)

export const madera = () => memo('madera', () => {
  const map = lienzo(256, 256, (g) => {
    g.fillStyle = '#E8BC88'; g.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 70; i++) {
      const y = azar() * 256
      g.strokeStyle = `rgba(${150 + azar() * 40},${95 + azar() * 30},50,${0.1 + azar() * 0.22})`
      g.lineWidth = 0.8 + azar() * 3
      g.beginPath(); g.moveTo(0, y)
      g.bezierCurveTo(80, y + azar() * 14 - 7, 170, y + azar() * 14 - 7, 256, y); g.stroke()
    }
  })
  return new THREE.MeshPhysicalMaterial({ map, roughness: 0.55, clearcoat: 0.15 })
})

// Peluche: relieve granulado y brillo aterciopelado, sin pelo
const grano = () => memo('grano', () => {
  const t = lienzo(256, 256, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 5200; i++) {
      const v = azar() > 0.5 ? 255 : 0
      g.fillStyle = `rgba(${v},${v},${v},.5)`
      g.beginPath(); g.arc(azar() * 256, azar() * 256, 1 + azar() * 1.8, 0, 7); g.fill()
    }
  })
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.colorSpace = THREE.NoColorSpace
  return t
})
export const peluche = (c) => memo('p' + c, () => new THREE.MeshPhysicalMaterial({
  color: c, roughness: 0.95, bumpMap: grano(), bumpScale: 2.2, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#fff'), 0.45),
}))

export function malla(geo, mat, x = 0, y = 0, z = 0, padre) {
  const m = new THREE.Mesh(geo, mat)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  if (padre) padre.add(m)
  return m
}
export const grupo = (x = 0, y = 0, z = 0, padre) => { const g = new THREE.Group(); g.position.set(x, y, z); if (padre) padre.add(g); return g }
export const caja = (w, h, d, r = 0.08) => memo(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2)))
export const esfera = (r, a = 40, b = 28) => memo(`e${r},${a},${b}`, () => new THREE.SphereGeometry(r, a, b))
export const capsula = (r, l) => memo(`c${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 8, 20))
export const toro = (R, r, arco = Math.PI * 2) => memo(`t${R},${r},${arco}`, () => new THREE.TorusGeometry(R, r, 20, 56, arco))

// Cilindro (o cono truncado) con cantos redondeados
export const disco = (r1, h, borde = 0.05, r2 = r1) => memo(`d${r1},${h},${borde},${r2}`, () => {
  const b = Math.min(borde, h / 2 - 0.001, r1, r2), pts = [new THREE.Vector2(0.001, -h / 2)]
  const esquina = (cx, cy, a0, a1) => { for (let i = 0; i <= 5; i++) { const a = a0 + ((a1 - a0) * i) / 5; pts.push(new THREE.Vector2(cx + Math.cos(a) * b, cy + Math.sin(a) * b)) } }
  esquina(r1 - b, -h / 2 + b, -Math.PI / 2, 0)
  esquina(r2 - b, h / 2 - b, 0, Math.PI / 2)
  pts.push(new THREE.Vector2(0.001, h / 2))
  return new THREE.LatheGeometry(pts, 48)
})
export const torno = (perfil) => new THREE.LatheGeometry(new THREE.SplineCurve(perfil.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48), 48)

export function extruir(forma, fondo, bisel = 0.05) {
  const g = new THREE.ExtrudeGeometry(forma, { depth: Math.max(fondo - bisel * 2, 0.001), bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 4, curveSegments: 32 })
  g.translate(0, 0, -(fondo - bisel * 2) / 2)
  return g
}

// Parche curvo entre dos curvas, apoyado sobre una superficie z(x,y)
function parche(arriba, abajo, z, mat, padre) {
  const nu = 24, nv = 8, pos = [], idx = []
  for (let i = 0; i <= nu; i++) {
    const u = (i / nu) * 2 - 1, a = arriba(u), b = abajo(u)
    for (let j = 0; j <= nv; j++) {
      const x = a[0] + (b[0] - a[0]) * (j / nv), y = a[1] + (b[1] - a[1]) * (j / nv)
      pos.push(x, y, z(x, y) + 0.012)
    }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const k = i * (nv + 1) + j
    idx.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx); g.computeVertexNormals()
  const m = malla(g, mat, 0, 0, 0, padre); m.castShadow = false
  return m
}

/** La cara de la pandilla: un ojo que guiña, uno abierto y boca de media luna. */
export function cara(padre, { s = 0.2, y = 0, z, color = COLOR.indigo, lengua = null }) {
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 1, side: THREE.DoubleSide })
  const g = grupo(0, y, 0, padre), zz = (x, yy) => z(x, yy + y)
  // guiño
  const pts = [-1, -0.5, 0, 0.5, 1].map((u) => { const x = -s * 0.95 + u * s * 0.38, yy = s * 0.42 + u * u * s * 0.03 + u * s * 0.04; return new THREE.Vector3(x, yy, zz(x, yy) + 0.01) })
  const ceja = malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, s * 0.1, 8), mat, 0, 0, 0, g)
  for (const p of [pts[0], pts.at(-1)]) malla(esfera(s * 0.1, 10, 8), mat, p.x, p.y, p.z, g)
  // ojo abierto
  const ex = s * 0.95, ey = s * 0.45
  const ojo = grupo(ex, ey, zz(ex, ey), g)
  const bola = malla(esfera(s * 0.28, 20, 16), mat, 0, 0, 0, ojo); bola.scale.z = 0.5
  malla(esfera(s * 0.085, 12, 10), new THREE.MeshBasicMaterial({ color: '#FFF7EC' }), s * 0.09, s * 0.09, s * 0.13, ojo)
  // boca
  parche((u) => [u * s * 0.68, -s * 0.12 - (1 - u * u) * s * 0.1], (u) => [u * s * 0.68, -s * 0.12 - Math.sqrt(Math.max(0, 1 - u * u)) * s * 0.66], zz, mat, g)
  if (lengua) parche((u) => [u * s * 0.3, -s * 0.52 - (1 - u * u) * s * -0.02], (u) => [u * s * 0.3, -s * 0.52 - Math.sqrt(Math.max(0, 1 - u * u)) * s * 0.22], (x, yy) => zz(x, yy) + 0.006, satin(lengua), g)
  g.userData.guiña = (v) => { ojo.scale.y = 1 - 0.86 * v }
  return g
}

export function placa(trazos, caja_, ancho, color, fondo = null) {
  const [x, y, w, h] = caja_
  const margen = fondo ? 0.16 : 0.02
  const W = 512, H = Math.round((W * h) / w)
  const t = lienzo(W, H, (g) => {
    if (fondo) { g.fillStyle = fondo; g.beginPath(); g.arc(W / 2, H / 2, Math.min(W, H) / 2, 0, 7); g.fill() }
    const k = (W / w) * (1 - margen * 2)
    g.translate(W * margen, (H - h * k) / 2); g.scale(k, k); g.translate(-x, -y)
    g.fillStyle = color
    for (const d of trazos) g.fill(new Path2D(d), 'evenodd')
  })
  return new THREE.Mesh(new THREE.PlaneGeometry(ancho, (ancho * H) / W), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -2 }))
}
export const placaLogo = (ancho, color = COLOR.indigo) => placa([LETRAS, E], CAJA, ancho, color)
export const placaE = (ancho, color = COLOR.leche, fondo = null) => placa([E], CAJA_E, ancho, color, fondo)

export function crearRenderer(canvas, opciones = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', ...opciones })
  r.toneMapping = THREE.NeutralToneMapping
  r.shadowMap.enabled = true
  r.shadowMap.type = THREE.PCFShadowMap
  return r
}

/** Luz lateral cálida y dura, sombra larga. */
export function ambientar(renderer, escena, { sombra = 2048, alcance = 8 } = {}) {
  const pm = new THREE.PMREMGenerator(renderer)
  escena.environment = memo('env' + renderer.info.memory.geometries + Math.random(), () => pm.fromScene(new RoomEnvironment(), 0.04).texture)
  escena.environmentIntensity = 0.38
  pm.dispose()
  const cielo = new THREE.HemisphereLight('#fff3e4', '#ffc9a8', 1.15)
  const sol = new THREE.DirectionalLight('#ffdcae', 2.3)
  sol.position.set(-7, 6.5, 5)
  sol.castShadow = true
  sol.shadow.mapSize.set(sombra, sombra)
  Object.assign(sol.shadow.camera, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: 1, far: 40 })
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03; sol.shadow.radius = 2
  escena.add(cielo, sol, sol.target)
  return { cielo, sol }
}
export function piso(escena, ancho = 60, fondo = 30, opacidad = 0.2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, fondo), new THREE.ShadowMaterial({ color: '#4a1030', opacity: opacidad }))
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true
  escena.add(m)
  return m
}
