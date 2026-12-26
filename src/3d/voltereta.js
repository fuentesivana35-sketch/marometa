// La única física del sitio: la tienda que se voltea. También hace el aterrizaje.
import RAPIER from '@dimforge/rapier3d-compat'
import { THREE, COLOR, satin, malla, grupo, caja, esfera, ambientar } from './kit.js'
import { crear } from './juguetes.js'
import { EN_3D } from '../catalogo.js'
import { clamp, mix, tramo, suave, salida, bulto } from './util.js'

const H = 10, PI = Math.PI
const PERSONAJES = ['pelota-rolo', 'nube-siesta', 'oso-siesta', 'robot-tamal', 'boliche-seis-caidas']
const EN_CELULAR = ['pelota-rolo', 'torre-pila', 'carro-bolillo', 'nube-siesta', 'oso-siesta', 'robot-tamal']
// la repisa de en medio queda al centro: sigue en su sitio cuando la tienda gira 180°
const GROSOR = 0.3

export async function crearJuego(renderer, { movil, golpe }) {
  await RAPIER.init()
  const escena = new THREE.Scene()
  const colorTienda = new THREE.Color(COLOR.azul), colorLeche = new THREE.Color(COLOR.leche)
  const fondo = colorTienda.clone()
  escena.background = fondo
  const camara = new THREE.PerspectiveCamera(20, 1, 1, 120)
  const D = H / 2 / Math.tan((10 * PI) / 180)
  camara.position.set(0, 0, D)
  const { sol } = ambientar(renderer, escena, { sombra: movil ? 1024 : 2048, alcance: 11 })
  sol.position.set(-6, 5, 9)
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.ShadowMaterial({ color: '#3a1850', opacity: 0.17 }))
  pared.position.z = -1.5; pared.receiveShadow = true; escena.add(pared)
  const decor = grupo(0, 0, 0, escena)

  const mundo = new RAPIER.World({ x: 0, y: -16, z: 0 })
  mundo.timestep = 1 / 60
  let W = 16, A = 3.3, aspecto = 1.6, muros = [], objetos = [], vuelta = 0, anim = null, agarrado = null, acumulado = 0, captura = null, centroY = 0, margenes = ''

  const material = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false })
  const largoRepisa = () => W * (aspecto < 0.85 ? 0.72 : 0.78)

  function decorar() {
    decor.clear()
    const alto = H / 2 - A
    const banda = (y, h, c, z = -0.9) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, h), material(c)); m.position.set(0, y, z); decor.add(m) }
    const tabla = (h, y, c, z) => { const m = new THREE.Mesh(caja(largoRepisa(), h, 0.7, 0.07), satin(c)); m.position.set(0, y, z); m.receiveShadow = true; decor.add(m) }
    tabla(GROSOR, 0, COLOR.rosa, -0.7)
    banda(-A - 2, 4, COLOR.rosa); banda(-A - 0.04, 0.12, '#FFD3E0', -0.88); banda(-A - alto * 0.72 - 2, 4, '#E57FA0', -0.86)
    const blanco = material(COLOR.leche)
    for (const [x, y, s] of [[W * 0.37, A - 0.7, 0.7]]) {
      const n = grupo(x, y, -1.2, decor)
      for (const [dx, dy, r] of [[-0.7, 0, 0.45], [0, 0.22, 0.65], [0.72, 0, 0.45]]) { const m = new THREE.Mesh(esfera(r, 32, 16), blanco); m.position.set(dx * s, dy * s, 0); m.scale.set(s, s, 0.05); n.add(m) }
    }
  }

  function limites() {
    muros.forEach((c) => mundo.removeCollider(c, false))
    const g = 2
    muros = [[0, -A - g, W / 2 + g * 2, g], [0, A + g, W / 2 + g * 2, g], [-W / 2 - g, 0, g, H], [W / 2 + g, 0, g, H]]
      .concat([[0, 0, largoRepisa() / 2, GROSOR / 2]])
      .map(([x, y, hx, hy]) => mundo.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, 3).setTranslation(x, y, 0).setFriction(0.7).setRestitution(0.15)))
  }

  const ids = movil ? EN_CELULAR : EN_3D
  const modelos = ids.map((id) => {
    const j = crear(id)
    if (id === 'xilofono-ocho') j.rotation.x = 0.85
    const c = new THREE.Box3().setFromObject(j)
    return { id, j, centro: c.getCenter(new THREE.Vector3()), tam: c.getSize(new THREE.Vector3()) }
  })

  function construir() {
    for (const o of objetos) { mundo.removeRigidBody(o.cuerpo); escena.remove(o.marco) }
    // dos filas: una en el piso y otra en la repisa. El tamaño más grande que quepa.
    const mitad = Math.ceil(modelos.length / 2)
    let S = 2.7, filas
    for (; S > 0.6; S -= 0.05) {
      const medidas = modelos.map((m) => {
        const k = Math.min((S * (m.id === 'pelota-rolo' ? 0.72 : 1)) / m.tam.y, (S * 1.25) / m.tam.x)
        return { m, k, w: m.tam.x * k, h: m.tam.y * k }
      })
      filas = [medidas.slice(0, mitad), medidas.slice(mitad)]
      const cabe = (f, ancho) => f.reduce((t, x) => t + x.w + 0.14, 0) < ancho
      if (cabe(filas[0], W - 0.3) && cabe(filas[1], largoRepisa()) && S < A - 0.35) break
    }
    objetos = []
    for (const [n, fila] of filas.entries()) {
      const base = n ? GROSOR / 2 : -A
      let x = -(fila.reduce((s, t) => s + t.w, 0) + 0.14 * (fila.length - 1)) / 2
      for (const { m, k, w, h } of fila) {
        const marco = grupo(0, 0, 0, escena), dentro = grupo(0, 0, 0, marco)
        dentro.scale.setScalar(k); dentro.add(m.j)
        m.j.position.copy(m.centro).multiplyScalar(-1)
        const casa = { x: x + w / 2, y: base + h / 2 + 0.01 }
        const cuerpo = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(casa.x, casa.y, 0)
          .enabledTranslations(true, true, false).enabledRotations(false, false, true).setCcdEnabled(true).setLinearDamping(0.15).setAngularDamping(0.7))
        const r = Math.min(0.16, w * 0.15, h * 0.15)
        const forma = m.id === 'pelota-rolo' ? RAPIER.ColliderDesc.ball(h / 2) : RAPIER.ColliderDesc.roundCuboid(w / 2 - r, h / 2 - r, 0.6, r)
        mundo.createCollider(forma.setRestitution(m.id === 'pelota-rolo' ? 0.55 : 0.22).setFriction(0.75), cuerpo)
        const o = { id: m.id, marco, j: m.j, cuerpo, casa, w, h, guiño: 9, v: { x: 0, y: 0 } }
        marco.userData.o = o
        objetos.push(o)
        x += w + 0.14
      }
    }
    for (let i = 0; i < 150; i++) mundo.step()
    objetos.forEach((o) => { const t = o.cuerpo.translation(); o.casa = { x: t.x, y: t.y } })
    sincronizar()
  }

  const anguloDe = (c) => { const q = c.rotation(); return 2 * Math.atan2(q.z, q.w) }
  const quat = (a) => ({ x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) })
  function colocar(o, x, y, a) {
    o.cuerpo.setTranslation({ x, y, z: 0 }, true); o.cuerpo.setRotation(quat(a), true)
    o.cuerpo.setLinvel({ x: 0, y: 0, z: 0 }, true); o.cuerpo.setAngvel({ x: 0, y: 0, z: 0 }, true)
  }
  function sincronizar() {
    for (const o of objetos) {
      const t = o.cuerpo.translation(), q = o.cuerpo.rotation()
      o.marco.position.set(t.x, t.y, 0); o.marco.quaternion.set(q.x, q.y, q.z, q.w)
    }
  }

  function voltear() {
    if (anim) return
    agarrado = null
    const volver = vuelta === 1
    vuelta = volver ? 0 : 1
    const de = objetos.map((o) => { const t = o.cuerpo.translation(); return { x: t.x, y: t.y, a: anguloDe(o.cuerpo) } })
    anim = { t: 0, dur: 0.9, paso(e) {
      decor.rotation.z = volver ? PI + PI * e : PI * e
      objetos.forEach((o, i) => {
        const p = de[i]
        if (volver) return colocar(o, mix(p.x, o.casa.x, e), mix(p.y, o.casa.y, e), mix(Math.atan2(Math.sin(p.a), Math.cos(p.a)), 0, e))
        const a = PI * e, x = p.x * Math.cos(a) - p.y * Math.sin(a), y = p.x * Math.sin(a) + p.y * Math.cos(a)
        colocar(o, x, y, p.a + a)
      })
    }, fin() {
      if (volver) decor.rotation.z = 0
      else objetos.forEach((o, i) => o.cuerpo.setAngvel({ x: 0, y: 0, z: ((i % 3) - 1) * 1.2 }, true))
    } }
  }
  function ordenar() {
    if (anim) return
    agarrado = null
    const de = objetos.map((o) => { const t = o.cuerpo.translation(), a = anguloDe(o.cuerpo); return { x: t.x, y: t.y, a: Math.atan2(Math.sin(a), Math.cos(a)) } })
    // con la tienda de cabeza, se acomodan sobre el piso nuevo
    anim = { t: 0, dur: 0.75, paso(e) { objetos.forEach((o, i) => colocar(o, mix(de[i].x, o.casa.x, e), mix(de[i].y, o.casa.y, e) + bulto(e, 0, 1) * 0.6, mix(de[i].a, 0, e))) }, fin() {} }
  }

  const rayo = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), punto = new THREE.Vector3()
  function apuntar(nx, ny) { rayo.setFromCamera({ x: nx, y: ny }, camara) }
  function tocar(nx, ny) {
    apuntar(nx, ny)
    const hit = rayo.intersectObjects(objetos.map((o) => o.marco), true)[0]
    if (!hit) return null
    let n = hit.object
    while (!n.userData.o) n = n.parent
    return n.userData.o
  }
  function agarrar(nx, ny) {
    if (anim) return false
    const o = tocar(nx, ny)
    if (!o) return false
    rayo.ray.intersectPlane(plano, punto)
    const t = o.cuerpo.translation()
    agarrado = { o, dx: t.x - punto.x, dy: t.y - punto.y, x: t.x, y: t.y }
    if (PERSONAJES.includes(o.id)) o.guiño = 0
    o.cuerpo.wakeUp()
    return true
  }
  function arrastrar(nx, ny) {
    if (!agarrado) return
    apuntar(nx, ny); rayo.ray.intersectPlane(plano, punto)
    agarrado.x = clamp(punto.x + agarrado.dx, -W / 2 + 0.3, W / 2 - 0.3)
    agarrado.y = clamp(punto.y + agarrado.dy, -A + 0.3, A - 0.3)
  }
  function soltar(toque) {
    if (agarrado && toque) {
      const o = agarrado.o
      o.cuerpo.setLinvel({ x: (Math.random() - 0.5) * 3, y: 7, z: 0 }, true)
      o.cuerpo.setAngvel({ x: 0, y: 0, z: (Math.random() - 0.5) * 4 }, true)
    }
    agarrado = null
  }

  function paso() {
    if (agarrado) {
      const c = agarrado.o.cuerpo, t = c.translation()
      let vx = (agarrado.x - t.x) * 14, vy = (agarrado.y - t.y) * 14
      const v = Math.hypot(vx, vy); if (v > 22) { vx *= 22 / v; vy *= 22 / v }
      c.setLinvel({ x: vx, y: vy, z: 0 }, true)
      const w = c.angvel(); c.setAngvel({ x: 0, y: 0, z: w.z * 0.9 }, true)
    }
    mundo.step()
    for (const o of objetos) {
      const c = o.cuerpo, t = c.translation(), v = c.linvel()
      const s = Math.hypot(v.x, v.y)
      if (s > 24) c.setLinvel({ x: (v.x * 24) / s, y: (v.y * 24) / s, z: 0 }, true)
      // red de seguridad: nadie se sale
      if (Math.abs(t.x) > W / 2 + 0.2 || Math.abs(t.y) > A + 0.2) colocar(o, clamp(t.x, -W / 2 + o.w / 2, W / 2 - o.w / 2), clamp(t.y, -A + o.h / 2, A - o.h / 2), anguloDe(c))
      const dv = Math.hypot(v.x - o.v.x, v.y - o.v.y)
      if (dv > 4) golpe(dv / 4)
      o.v = { x: v.x, y: v.y }
    }
  }

  /** arriba y abajo: fracción de la pantalla reservada para el texto y los botones */
  function redimensionar(a, arriba = 0.2, abajo = 0.13) {
    const clave = `${arriba.toFixed(3)} ${abajo.toFixed(3)}`
    if (Math.abs(a - aspecto) < 0.01 && clave === margenes && objetos.length) return
    aspecto = a; margenes = clave; W = H * a
    A = (H * (1 - arriba - abajo)) / 2; centroY = (H * (arriba - abajo)) / 2
    camara.position.y = centroY
    camara.aspect = a; camara.updateProjectionMatrix()
    vuelta = 0; decor.rotation.z = 0; anim = null; agarrado = null; captura = null
    decorar(); limites(); construir()
  }

  function guiños(dt) {
    for (const o of objetos) {
      if (o.guiño < 0.6) { o.guiño += dt; o.j.userData.guiña?.(bulto(o.guiño, 0, 0.6) ** 0.5) }
    }
  }

  function actualizar(dt) {
    restaurar()
    fondo.copy(colorTienda); escena.background = fondo; decor.visible = pared.visible = true
    if (anim) {
      anim.t += dt
      anim.paso(salida(clamp(anim.t / anim.dur)))
      if (anim.t >= anim.dur) { anim.fin(); anim = null }
    } else {
      acumulado = Math.min(acumulado + dt, 0.1)
      while (acumulado >= 1 / 60) { paso(); acumulado -= 1 / 60 }
    }
    sincronizar(); guiños(dt)
  }

  function restaurar() {
    if (!captura) return
    captura = null
    objetos.forEach((o) => { o.marco.scale.setScalar(1); o.marco.visible = true })
    sincronizar(); decor.rotation.z = vuelta * PI
  }

  /** a: ruedan a la repisa. b: cada uno a su tarjeta. rects en píxeles. */
  function aterrizar(a, b, rects, ancho, alto) {
    if (!captura) {
      anim = null; agarrado = null
      captura = objetos.map((o) => ({ x: o.marco.position.x, y: o.marco.position.y, a: Math.atan2(Math.sin(anguloDe(o.cuerpo)), Math.cos(anguloDe(o.cuerpo))) }))
    }
    const total = objetos.reduce((s, o) => s + o.w + 0.15, 0)
    const k = Math.min(1, (W - 0.6) / total)
    let x = -(total * k) / 2
    const ea = suave(a), eb = suave(b)
    objetos.forEach((o, i) => {
      const de = captura[i]
      const fx = x + (o.w * k) / 2, fy = -A + (o.h * k) / 2
      x += (o.w + 0.15) * k
      let px = mix(de.x, fx, ea), py = mix(de.y, fy, ea), s = mix(1, k, ea), ang = mix(de.a, 0, ea) + (fx < de.x ? 1 : -1) * PI * 2 * (1 - ea) * (a > 0 ? 1 : 0)
      if (a <= 0) ang = de.a
      const r = rects[o.id]
      if (b > 0) {
        if (r) {
          const tx = ((r.left + r.width / 2) / ancho - 0.5) * W, ty = centroY + (0.5 - (r.top + r.height / 2) / alto) * H
          const ts = Math.min(((r.width / ancho) * W * 0.78) / o.w, ((r.height / alto) * H * 0.78) / o.h)
          px = mix(fx, tx, eb); py = mix(fy, ty, eb) + bulto(b, 0, 0.8) * 0.6; s = mix(k, ts, eb); ang = -PI * 2 * eb * Math.sign(tx - fx || 1)
        } else px = fx + eb * (fx < 0 ? -1 : 1) * W
      }
      o.marco.position.set(px, py, 0); o.marco.rotation.set(0, 0, ang); o.marco.scale.setScalar(s)
    })
    decor.rotation.z = mix(vuelta * PI, vuelta * PI * 2, ea)
    fondo.copy(colorTienda).lerp(colorLeche, suave(tramo(a, 0.2, 1)))
    escena.background = b > 0 ? null : fondo
    decor.visible = pared.visible = b <= 0
  }

  return { escena, camara, actualizar, redimensionar, voltear, ordenar, agarrar, arrastrar, soltar, aterrizar, tocar, get agarrando() { return !!agarrado }, get objetos() { return objetos }, get cuerpos() { return objetos.map((o) => { const t = o.cuerpo.translation(); return { id: o.id, x: t.x, y: t.y } }) }, get caja() { return { W, A, centroY } } }
}
