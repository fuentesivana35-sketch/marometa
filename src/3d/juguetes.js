// Los 12 protagonistas, modelados con código a partir del catálogo.
// Cada fábrica devuelve un grupo apoyado en y=0, de frente a +z, con sus piezas móviles en userData.partes.
import { THREE, COLOR, satin, brillo, luzMat, madera, peluche, malla, grupo, caja, esfera, capsula, toro, disco, torno, extruir, cara, placaLogo, placaE } from './kit.js'

const { naranja, rosa, turquesa, limon, azul, leche, indigo } = COLOR
const PI = Math.PI

function rueda(padre, x, y, z, r, ancho = 0.24) {
  const g = grupo(x, y, z, padre), giro = grupo(0, 0, 0, g)
  const llanta = malla(disco(r, ancho, ancho * 0.45), satin(indigo), 0, 0, 0, giro); llanta.rotation.x = PI / 2
  const centro = malla(disco(r * 0.48, ancho + 0.05, 0.03), madera(), 0, 0, 0, giro); centro.rotation.x = PI / 2
  return giro
}

function rolo(r = 0.6) {
  const g = grupo(), bola = grupo(0, r, 0, g)
  const corte = PI * 0.63
  malla(new THREE.SphereGeometry(r, 64, 40, 0, PI * 2, 0, corte), brillo(naranja), 0, 0, 0, bola)
  malla(new THREE.SphereGeometry(r, 64, 24, 0, PI * 2, corte, PI - corte), brillo(rosa), 0, 0, 0, bola)
  const c = cara(bola, { s: r * 0.44, y: r * 0.1, z: (x, y) => Math.sqrt(Math.max(0, r * r - x * x - y * y)) })
  g.userData = { partes: { bola }, guiña: c.userData.guiña, radio: r }
  return g
}

function camion() {
  const g = grupo()
  malla(caja(3.05, 0.2, 1.05, 0.08), madera(), 0, 0.6, 0, g)
  const cab = grupo(1.08, 0.7, 0, g)
  malla(caja(0.92, 1.0, 1.14, 0.24), satin('#2FB89A'), 0, 0.5, 0, cab)
  malla(caja(0.07, 0.4, 0.82, 0.03), satin(leche), 0.45, 0.68, 0, cab)
  for (const z of [-0.565, 0.565]) malla(caja(0.46, 0.4, 0.05, 0.02), satin(leche), 0.05, 0.68, z, cab)
  for (const z of [-0.2, 0.2]) malla(esfera(0.08), satin(limon), 0.46, 0.22, z * 2, cab)
  // caja de carga: gira sobre su eje trasero para volcar
  const tolva = grupo(-1.52, 0.72, 0, g)
  for (const z of [-0.54, 0.54]) {
    malla(caja(1.98, 0.46, 0.1, 0.04), satin(limon), 0.99, 0.25, z, tolva)
    malla(caja(2.04, 0.09, 0.14, 0.04), madera(), 0.99, 0.51, z, tolva)
  }
  for (const x of [0.04, 1.94]) malla(caja(0.1, 0.46, 1.08, 0.04), satin(limon), x, 0.25, 0, tolva)
  const texto = placaLogo(1.35); texto.position.set(0.99, 0.24, 0.596); tolva.add(texto)
  const carga = [
    malla(caja(0.44, 0.44, 0.44, 0.07), satin(naranja), 0.45, 0.42, 0.14, tolva),
    malla(caja(0.44, 0.44, 0.44, 0.07), satin(rosa), 0.96, 0.42, -0.14, tolva),
    malla(caja(0.4, 0.4, 0.4, 0.07), satin(limon), 0.62, 0.86, 0, tolva),
    malla(esfera(0.25), brillo(azul), 1.5, 0.45, 0.05, tolva),
  ]
  const ruedas = []
  for (const x of [1.05, -0.35, -1.12]) for (const z of [-0.66, 0.66]) ruedas.push(rueda(g, x, 0.36, z, 0.36))
  g.userData = { partes: { ruedas, tolva, carga, cab } }
  return g
}

function arcoGeo(R, grosor, fondo) {
  const s = new THREE.Shape()
  s.moveTo(R, 0); s.absarc(0, 0, R, 0, PI, false); s.lineTo(-(R - grosor), 0); s.absarc(0, 0, R - grosor, PI, 0, true); s.closePath()
  return extruir(s, fondo, 0.045)
}
function arcos() {
  const g = grupo()
  const juego = grupo(-0.38, 0, 0, g)
  const lista = [[1.2, naranja], [0.97, rosa], [0.74, limon], [0.51, turquesa], [0.28, azul]].map(([R, c], i) =>
    malla(arcoGeo(R, i === 4 ? 0.16 : 0.215, 0.52), satin(c), 0, 0, 0, juego))
  const suelto = malla(arcoGeo(0.56, 0.23, 0.52), satin('#9BB0E8'), 1.62, 0, 0.12, g)
  lista.push(suelto)
  g.userData = { partes: { arcos: lista, juego, suelto } }
  return g
}

function torre() {
  const g = grupo()
  malla(disco(0.98, 0.2, 0.08), madera(), 0, 0.1, 0, g)
  malla(disco(0.11, 1.7, 0.08), madera(), 0, 0.95, 0, g)
  let y = 0.2
  const aros = [[0.6, 0.24, rosa], [0.5, 0.2, azul], [0.41, 0.17, limon], [0.33, 0.14, turquesa]].map(([R, r, c]) => {
    const a = grupo(0, y + r * 0.96, 0, g)
    const m = malla(toro(R, r), brillo(c), 0, 0, 0, a); m.rotation.x = PI / 2
    a.userData.alto = r
    y += r * 1.92
    return a
  })
  const bola = malla(esfera(0.27), brillo(naranja), 0, y + 0.24, 0, g)
  g.userData = { partes: { aros, bola } }
  return g
}

function hongo() {
  const g = grupo()
  const tallo = luzMat('#FBE3B4', '#FFC76A'), mota = luzMat(leche, '#FFE9A8'), gorro = luzMat(naranja, '#FF4A10')
  malla(torno([[0.01, 0], [0.5, 0.02], [0.57, 0.12], [0.45, 0.6], [0.36, 1.15], [0.34, 1.45], [0.01, 1.5]]), tallo, 0, 0, 0, g)
  const copa = grupo(0, 1.3, 0, g)
  malla(torno([[0.01, 0.02], [0.8, 0.0], [1.2, 0.03], [1.31, 0.15], [1.2, 0.42], [0.95, 0.72], [0.55, 0.95], [0.01, 1.04]]), gorro, 0, 0, 0, copa)
  const sobre = (r, y, a, tam) => {
    const m = malla(esfera(tam, 24, 16), mota, Math.sin(a) * r, y, Math.cos(a) * r, copa)
    m.lookAt(new THREE.Vector3(Math.sin(a) * r * 2.2, y + 1.3 + (y - 0.25) * 1.6, Math.cos(a) * r * 2.2))
    m.scale.z = 0.22
  }
  sobre(0.99, 0.64, -0.35, 0.3); sobre(0.62, 0.89, 0.6, 0.16); sobre(0.66, 0.87, -0.9, 0.1); sobre(1.05, 0.58, 0.75, 0.08); sobre(0.9, 0.72, 2.6, 0.18)
  g.userData = { partes: { copa }, luz: (v) => { tallo.emissiveIntensity = 0.06 + v * 0.85; mota.emissiveIntensity = 0.06 + v; gorro.emissiveIntensity = 0.06 + v * 0.22 } }
  return g
}

function nube() {
  const g = grupo()
  malla(caja(1.55, 0.26, 0.7, 0.07), madera(), 0, 0.13, 0, g)
  const mat = luzMat('#FFF0CF', '#FFD98A'), cuerpo = grupo(0, 0.26, 0, g)
  for (const [x, y, z, r] of [[-0.86, 0.36, 0, 0.36], [-0.44, 0.7, 0, 0.5], [0.22, 0.82, -0.06, 0.56], [0.74, 0.52, 0, 0.42], [1.02, 0.32, 0.02, 0.3], [-0.1, 0.4, 0.04, 0.5], [0.42, 0.38, 0.1, 0.42], [-0.55, 0.34, 0.1, 0.38]]) {
    malla(esfera(r), mat, x, y, z, cuerpo).receiveShadow = false
  }
  const frente = grupo(0, 0, 0, cuerpo)
  const c = cara(frente, { s: 0.27, y: 0.5, z: () => 0.585 })
  g.userData = { partes: { cuerpo }, guiña: c.userData.guiña, luz: (v) => { mat.emissiveIntensity = 0.06 + v * 0.62 } }
  return g
}

function faro() {
  const g = grupo()
  malla(disco(0.9, 0.2, 0.08), madera(), 0, 0.1, 0, g)
  const radio = (y) => 0.6 - (y - 0.2) * 0.14
  for (let i = 0; i < 4; i++) {
    const y0 = 0.2 + i * 0.4
    malla(disco(radio(y0), 0.41, 0.04, radio(y0 + 0.4)), satin(i % 2 ? leche : naranja), 0, y0 + 0.2, 0, g)
  }
  malla(caja(0.22, 0.36, 0.1, 0.1), satin(indigo), 0, 0.38, 0.57, g)
  malla(caja(0.14, 0.2, 0.08, 0.05), satin(indigo), 0, 1.2, 0.44, g)
  malla(disco(0.5, 0.13, 0.05), satin(indigo), 0, 1.86, 0, g)
  const vidrio = luzMat('#FFE9A8', '#FFD45A')
  malla(disco(0.29, 0.42, 0.03), vidrio, 0, 2.13, 0, g)
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + PI / 6; malla(disco(0.026, 0.44, 0.01), satin(indigo), Math.sin(a) * 0.3, 2.13, Math.cos(a) * 0.3, g) }
  malla(disco(0.44, 0.36, 0.05, 0.08), satin(turquesa), 0, 2.52, 0, g)
  malla(esfera(0.09), satin(limon), 0, 2.76, 0, g)
  g.userData = { partes: { linterna: grupo(0, 2.13, 0, g) }, luz: (v) => { vidrio.emissiveIntensity = 0.06 + v * 1.1 } }
  return g
}

function xilofono() {
  const g = grupo()
  const colores = [naranja, limon, turquesa, azul, rosa, '#E8362B', indigo, leche]
  for (const z of [-0.36, 0.36]) {
    const riel = malla(caja(3.3, 0.18, 0.14, 0.05), madera(), 0, 0.14, z * 0.9, g)
    riel.rotation.y = z > 0 ? 0.075 : -0.075
  }
  const teclas = colores.map((c, i) => {
    const largo = 1.42 - i * 0.085, t = grupo(-1.4 + i * 0.4, 0.3, 0, g)
    const mat = luzMat(c, c === indigo ? '#5A63E8' : c)
    mat.emissiveIntensity = 0
    malla(caja(0.33, 0.13, largo, 0.055), mat, 0, 0, 0, t)
    for (const z of [-1, 1]) malla(esfera(0.04, 14, 10), satin(limon), 0, 0.07, z * (largo / 2 - 0.14), t)
    t.userData = { mat, largo }
    return t
  })
  const baquetas = [[naranja, -0.5, 1.02, 0.12], [turquesa, -0.3, 1.3, -0.14]].map(([c, x, z, a]) => {
    const b = grupo(x, 0.11, z, g); b.rotation.y = a
    const palo = malla(disco(0.035, 1.5, 0.02), madera(), 0.6, 0, 0, b); palo.rotation.z = PI / 2
    malla(esfera(0.13), brillo(c), -0.2, 0.02, 0, b)
    return b
  })
  g.userData = { partes: { teclas, baquetas } }
  return g
}

function pino(color, conCara) {
  const g = grupo()
  const cuerpo = grupo(0, 0, 0, g)
  malla(torno([[0.01, 0], [0.2, 0.01], [0.3, 0.22], [0.31, 0.42], [0.2, 0.75], [0.12, 0.98], [0.13, 1.1], [0.19, 1.26], [0.15, 1.42], [0.01, 1.48]]), brillo(color), 0, 0, 0, cuerpo)
  const cuello = malla(toro(0.128, 0.032), satin(leche), 0, 0.99, 0, cuerpo); cuello.rotation.x = PI / 2
  if (conCara) {
    const c = cara(cuerpo, { s: 0.1, y: 1.24, z: (x, y) => Math.sqrt(Math.max(0.001, 0.19 ** 2 - x * x - (y - 1.26) ** 2)) })
    g.userData.guiña = c.userData.guiña
  }
  return g
}
function boliche() {
  const g = grupo()
  const pos = [[0, 0.62, naranja, true], [-0.44, 0.12, turquesa], [0.46, 0.14, limon], [-0.86, -0.38, rosa], [0.02, -0.42, azul], [0.88, -0.36, naranja]]
  const pinos = pos.map(([x, z, c, f]) => { const p = pino(c, f); p.position.set(x, 0, z); g.add(p); return p })
  const bola = grupo(-1.55, 0.42, 0.75, g)
  malla(esfera(0.42), brillo(indigo), 0, 0, 0, bola)
  const e = placaE(0.42, limon); e.position.z = 0.425; bola.add(e)
  g.userData = { partes: { pinos, bola }, guiña: pinos[0].userData.guiña }
  return g
}

function oso() {
  const g = grupo()
  const piel = peluche('#B0703F'), crema = peluche('#F6E2C4'), sonrosa = peluche('#EE8C92')
  const torso = grupo(0, 0.95, 0, g)
  const t = malla(esfera(0.78), piel, 0, 0, 0, torso); t.scale.set(1, 1.1, 0.88)
  const panza = malla(esfera(0.55), crema, 0, -0.06, 0.36, torso); panza.scale.set(1, 1.12, 0.72)
  const cabeza = grupo(0, 2.12, 0.04, g)
  malla(esfera(0.69), piel, 0, 0, 0, cabeza).scale.set(1.06, 0.96, 0.94)
  for (const s of [-1, 1]) {
    malla(esfera(0.25), piel, s * 0.54, 0.52, -0.04, cabeza).scale.z = 0.7
    malla(esfera(0.13), sonrosa, s * 0.54, 0.52, 0.12, cabeza).scale.z = 0.5
    const brazo = malla(capsula(0.24, 0.55), piel, s * 0.79, 1.1, 0.2, g); brazo.rotation.set(-0.35, 0, s * 0.62)
    const pierna = malla(capsula(0.3, 0.42), piel, s * 0.56, 0.32, 0.55, g); pierna.rotation.set(PI / 2, 0, -s * 0.42)
    const planta = malla(esfera(0.19), sonrosa, s * 0.73, 0.32, 1.02, g); planta.scale.z = 0.35; planta.rotation.y = s * 0.42
  }
  malla(esfera(0.3), crema, 0, -0.17, 0.51, cabeza).scale.set(1.12, 0.86, 0.75)
  malla(esfera(0.11), brillo(indigo), 0, -0.07, 0.74, cabeza).scale.set(1.35, 0.9, 0.8)
  const boca = malla(toro(0.09, 0.016, PI), satin(indigo), 0, -0.22, 0.735, cabeza); boca.rotation.z = PI
  const ceja = malla(toro(0.11, 0.027, PI * 0.8), satin(indigo), -0.25, 0.09, 0.635, cabeza); ceja.rotation.z = PI * 1.1
  const ojo = grupo(0.25, 0.12, 0.62, cabeza)
  malla(esfera(0.085), brillo(indigo), 0, 0, 0, ojo)
  malla(esfera(0.025, 10, 8), new THREE.MeshBasicMaterial({ color: leche }), 0.03, 0.03, 0.078, ojo)
  const cuello = malla(toro(0.43, 0.085), satin(naranja), 0, 1.6, 0.04, g); cuello.rotation.x = PI / 2
  g.userData = { partes: { cabeza, torso, panza }, guiña: (v) => { ojo.scale.y = 1 - 0.88 * v } }
  return g
}

function carro() {
  const g = grupo()
  malla(caja(2.3, 0.72, 1.06, 0.3), satin(naranja), 0, 0.82, 0, g)
  const s = new THREE.Shape()
  s.moveTo(-0.78, 0); s.lineTo(-0.6, 0.6); s.quadraticCurveTo(-0.55, 0.72, -0.4, 0.72)
  s.lineTo(0.33, 0.72); s.quadraticCurveTo(0.48, 0.72, 0.55, 0.6); s.lineTo(0.86, 0); s.closePath()
  malla(extruir(s, 0.9, 0.12), satin(naranja), -0.12, 1.12, 0, g)
  for (const z of [-0.455, 0.455]) for (const [x, w] of [[-0.38, 0.4], [0.14, 0.42]]) malla(caja(w, 0.34, 0.04, 0.02), satin(leche), x, 1.5, z, g)
  const e = placaE(0.44, naranja, leche); e.position.set(0, 0.85, 0.537); g.add(e)
  for (const z of [-0.32, 0.32]) malla(esfera(0.11), brillo(limon), 1.13, 0.86, z, g)
  const ruedas = []
  for (const x of [-0.72, 0.72]) for (const z of [-0.62, 0.62]) ruedas.push(rueda(g, x, 0.46, z, 0.46, 0.3))
  g.userData = { partes: { ruedas } }
  return g
}

function robot() {
  const g = grupo()
  for (const s of [-1, 1]) {
    malla(caja(0.42, 0.62, 0.46, 0.11), satin(indigo), s * 0.27, 0.37, 0, g)
    malla(caja(0.47, 0.16, 0.56, 0.07), satin(indigo), s * 0.27, 0.08, 0.04, g)
  }
  malla(caja(1.14, 0.94, 0.66, 0.15), satin(limon), 0, 1.15, 0, g)
  ;[naranja, indigo, turquesa].forEach((c, i) => { const b = malla(disco(0.11, 0.09, 0.04), brillo(c), -0.3 + i * 0.3, 1.32, 0.35, g); b.rotation.x = PI / 2 })
  malla(caja(0.68, 0.12, 0.07, 0.035), madera(), 0, 0.95, 0.33, g)
  const brazos = [-1, 1].map((s) => {
    const b = grupo(s * 0.73, 1.45, 0, g)
    malla(caja(0.27, 0.9, 0.32, 0.13), satin(rosa), 0, -0.34, 0, b)
    return b
  })
  malla(disco(0.19, 0.2, 0.04), madera(), 0, 1.7, 0, g)
  const cabeza = grupo(0, 1.8, 0, g)
  malla(caja(1.38, 0.94, 0.76, 0.24), satin(turquesa), 0, 0.47, 0, cabeza)
  malla(caja(1.04, 0.66, 0.08, 0.07), brillo(indigo), 0, 0.47, 0.375, cabeza)
  const amarillo = new THREE.MeshBasicMaterial({ color: limon })
  malla(capsula(0.05, 0.18), amarillo, -0.24, 0.6, 0.43, cabeza).rotation.z = PI / 2
  const ojo = malla(esfera(0.11, 20, 14), amarillo, 0.25, 0.6, 0.42, cabeza); ojo.scale.z = 0.3
  const s = new THREE.Shape(); s.moveTo(-0.24, 0); s.lineTo(0.24, 0); s.absarc(0, 0, 0.24, 0, PI, true)
  malla(new THREE.ShapeGeometry(s, 32), amarillo, 0, 0.43, 0.421, cabeza)
  malla(disco(0.045, 0.34, 0.02), madera(), 0, 1.08, 0, cabeza)
  malla(esfera(0.15), brillo(naranja), 0, 1.32, 0, cabeza)
  g.userData = { partes: { cabeza, brazos }, guiña: (v) => { ojo.scale.y = 1 - 0.85 * v } }
  return g
}

export const FABRICAS = {
  'pelota-rolo': rolo, 'camion-mudanza': camion, 'arcos-para-armar': arcos, 'torre-pila': torre,
  'lampara-hongo': hongo, 'nube-siesta': nube, 'faro-despierto': faro, 'xilofono-ocho': xilofono,
  'boliche-seis-caidas': boliche, 'oso-siesta': oso, 'carro-bolillo': carro, 'robot-tamal': robot,
}
export const crear = (id) => { const g = FABRICAS[id](); g.name = id; return g }
export { pino, rolo }
