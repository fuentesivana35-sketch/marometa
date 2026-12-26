// La cadena: animación precalculada. Todo es función de p (0 a 6, una unidad por línea),
// así que se ve igual siempre, avanza y regresa sin atorarse.
import { THREE, COLOR, satin, madera, malla, grupo, caja, disco, toro, ambientar, piso } from './kit.js'
import { crear, pino, rolo } from './juguetes.js'
import { clamp, mix, tramo, suave, salida, entrada, bulto, clave, salto } from './util.js'

const L = 16, R = 0.6, PI = Math.PI
const NOTAS = [523, 587, 659, 698, 784, 880, 988, 1047]

const FONDOS = [[0, COLOR.naranja], [0.93, COLOR.naranja], [1.03, COLOR.rosa], [1.99, COLOR.rosa], [2.13, COLOR.indigo], [2.93, COLOR.indigo], [3.07, COLOR.limon], [3.93, COLOR.limon], [4.05, COLOR.azul], [4.93, COLOR.azul], [5.07, COLOR.naranja], [6, COLOR.naranja]]
const REPISAS = { [COLOR.naranja]: '#E2460F', [COLOR.rosa]: '#E57FA0', [COLOR.indigo]: '#2C318A', [COLOR.limon]: '#EDA912', [COLOR.azul]: '#6684DC' }
function colorEn(p, mapa, destino) {
  let i = 1
  while (i < FONDOS.length - 1 && p > FONDOS[i][0]) i++
  const [a, ca] = FONDOS[i - 1], [b, cb] = FONDOS[i]
  return destino.set(mapa(ca)).lerp(new THREE.Color(mapa(cb)), tramo(p, a, b))
}

export function crearCadena(renderer, { movil, nota, golpe }) {
  const escena = new THREE.Scene()
  escena.background = new THREE.Color()
  const camara = new THREE.PerspectiveCamera(30, 1, 0.5, 160)
  const { cielo, sol } = ambientar(renderer, escena, { sombra: movil ? 1024 : 2048, alcance: 14 })
  const suelo = piso(escena, 200, 40); suelo.position.set(40, 0, -17.8)

  // repisa: el canto frontal ocupa el sexto inferior
  const canto = new THREE.MeshBasicMaterial({ toneMapped: false }), filo = new THREE.MeshBasicMaterial({ toneMapped: false })
  const frente = new THREE.Mesh(new THREE.BoxGeometry(160, 14, 0.2), canto); frente.position.set(45, -7, 2.3); escena.add(frente)
  const orilla = new THREE.Mesh(new THREE.BoxGeometry(160, 0.16, 0.22), filo); orilla.position.set(45, -0.08, 2.32); escena.add(orilla)

  const poner = (obj, x, y, z, s = 1, ry = 0) => { obj.position.set(x, y, z); obj.scale.setScalar(s); obj.rotation.y = ry; escena.add(obj); return obj }

  const pelota = rolo(R); escena.add(pelota)
  const bola = pelota.userData.partes.bola; bola.position.y = 0

  // ── Rueda ──
  const S0 = 1.7, camion = crear('camion-mudanza'), eje = grupo(0, 0.36 * S0, 0, escena)
  camion.scale.setScalar(S0); camion.position.set(-1.05 * S0, -0.36 * S0, 0); eje.add(camion)
  const { ruedas, tolva, carga } = camion.userData.partes
  const cargaBase = carga.map((c) => c.position.clone())

  // ── Arma ──
  const juego = crear('arcos-para-armar'), [naranja, rosa, limon, turquesa, azul, suelto] = juego.userData.partes.arcos
  const yaw = PI / 2 - 0.55
  poner(suelto, L + 2.4, 0, 0, 2.5, yaw); poner(limon, L + 4.7, 0, 0, 2.4, yaw); poner(naranja, L + 7.4, 0, 0, 1.95, yaw)
  poner(rosa, L + 4, 0, -4.6, 2.4, 0.2); poner(turquesa, L + 8.5, 0, -4, 2.2, -0.2); azul.visible = false
  const S1 = 1.7, XT = L + 12.2
  const torre = poner(crear('torre-pila'), XT, 0, 0, S1)
  const { aros, bola: pomo } = torre.userData.partes
  const piezas = [...aros, pomo].map((o) => ({ o, base: o.position.clone() }))
  const palanca = grupo(2 * L + 0.9, 0, -1.3, escena)
  malla(disco(0.75, 0.3, 0.1), madera(), 0, 0.15, 0, palanca); malla(disco(0.16, 1.8, 0.05), madera(), 0, 1.1, 0, palanca)
  const placaInt = malla(caja(1.05, 1.05, 0.34, 0.16), satin(COLOR.leche), 0, 2.2, 0, palanca)
  const botonInt = malla(disco(0.34, 0.3, 0.12), satin(COLOR.naranja), 0, 2.2, 0.26, palanca); botonInt.rotation.x = PI / 2

  // ── Brilla ──
  const lamparas = [['lampara-hongo', 2 * L + 4, -1.9, 1.85], ['nube-siesta', 2 * L + 8.4, -1.6, 1.65], ['faro-despierto', 2 * L + 12.6, -2, 1.9]].map(([id, x, z, s], i) => {
    const o = poner(crear(id), x, 0, z, s, id === 'faro-despierto' ? -0.2 : 0)
    const punto = new THREE.PointLight('#ffc46b', 0, 14, 1.4); punto.position.set(x, 2.4, z + 2.2); escena.add(punto)
    const halo = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshBasicMaterial({ map: resplandor(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
    halo.rotation.x = -PI / 2; halo.position.set(x, 0.02, z + 0.7); escena.add(halo)
    return { o, punto, halo, ini: 0.1 + i * 0.17 }
  })
  const matHaz = new THREE.MeshBasicMaterial({ color: '#FFE9A8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide })
  const cono = new THREE.ConeGeometry(1.5, 1, 40, 1, true); cono.translate(0, -0.5, 0); cono.rotateX(-PI / 2)
  const haz = new THREE.Mesh(cono, matHaz); haz.position.set(2 * L + 12.6, 2.13 * 1.9, -2); escena.add(haz)
  const mancha = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), new THREE.MeshBasicMaterial({ map: resplandor(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
  mancha.rotation.x = -PI / 2; escena.add(mancha)

  // ── Crea ──
  const S3 = 2.4, ang = 0.26, gx = 3 * L + 8.6, gy = 0.8
  const xilo = crear('xilofono-ocho'); poner(xilo, gx, gy, 0, S3); xilo.rotation.z = -ang
  xilo.userData.partes.baquetas.forEach((b) => (b.visible = false))
  const teclas = xilo.userData.partes.teclas
  for (const [x, h] of [[gx - 3.2, gy + 0.78], [gx + 3.2, gy - 0.86]]) if (h > 0.05) malla(caja(0.9, h, 2, 0.14), satin(COLOR.azul), x, h / 2, -0.2, escena)
  const sobre = (i) => { const lx = (-1.4 + i * 0.4) * S3, h = 0.365 * S3 + R; return [gx + lx * Math.cos(ang) + h * Math.sin(ang), gy - lx * Math.sin(ang) + h * Math.cos(ang), 0] }
  const tau = (i) => 0.22 + i * 0.072
  const ondas = teclas.map((t, i) => {
    const m = new THREE.Mesh(toro(1, 0.05), new THREE.MeshBasicMaterial({ color: t.userData.mat.color, transparent: true, depthWrite: false, toneMapped: false }))
    const c = sobre(i); m.position.set(c[0], c[1] - R, 0); escena.add(m); return m
  })

  // ── Gira ──
  const XP = 4 * L + 9.5
  const pinos = [[0, 0, COLOR.naranja, true, 1.7, 1.7], [0.8, 0.5, COLOR.turquesa, false, 2.8, 2.2], [0.8, -0.5, COLOR.limon, false, 2.2, -2.1], [1.6, 1, COLOR.rosa, false, 3.6, 1.3], [1.6, 0, COLOR.azul, false, 4.1, -1.5], [1.6, -1, COLOR.naranja, false, 3, -3]].map(([x, z, c, f, fx, fz], i) => {
    const o = grupo(XP + x * 1.15, 0.6 * 2, z * 1.3, escena), m = pino(c, f)
    m.scale.setScalar(2); m.position.y = -0.6 * 2; o.add(m)
    return { o, base: o.position.clone(), fin: [XP + x + fx, 0.62, fz], giro: (i % 2 ? -1 : -3) * (PI / 2), i }
  })

  // ── Invitados ──
  const XO = 5 * L + 10.8
  const oso = poner(crear('oso-siesta'), XO, 0.55, -0.8, 2.3, -0.12); oso.rotation.x = -0.5
  oso.updateMatrixWorld(true)
  const panza = oso.localToWorld(new THREE.Vector3(0, 0.98, 0.76 + R / 2.3 - 0.03))
  malla(caja(5.4, 0.7, 3.2, 0.3), satin(COLOR.rosa), XO, 0.3, -0.9, escena)
  const XR = 5 * L + 4
  const rampa = new THREE.Shape(); rampa.moveTo(-1.5, 0); rampa.lineTo(1.1, 0); rampa.lineTo(1.1, 0.9); rampa.closePath()
  malla(new THREE.ExtrudeGeometry(rampa, { depth: 1.4, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelOffset: -0.08 }), madera(), XR, 0, -0.7, escena)

  // Juguetes de fondo, grandes como edificios
  if (!movil) {
    poner(crear('carro-bolillo'), -3.5, 0, -10, 2, 0.6); poner(crear('robot-tamal'), L + 13, 0, -8, 2.4, -0.3)
    poner(crear('robot-tamal'), 3 * L + 3, 0, -7, 2, 0.3); poner(crear('carro-bolillo'), 4 * L + 3, 0, -7.5, 2.3, 0.4)
    poner(crear('torre-pila'), 5 * L + 2, 0, -8, 2.4)
  }

  // ── Recorrido de Rolo ──
  const camionX = (u) => clave(u, [[0.24, 4.6], [0.57, 10, suave]])
  const rotar = { 4: (u) => clave(u, [[0, 0], [0.42, 0.5], [0.72, 0.58], [1, 1]]) }
  function recorrido(p) {
    const i = Math.min(5, Math.floor(p)), u = clamp(p - i), X = i * L
    if (i === 0) {
      const lecho = (v) => [camionX(v) - 0.9, 2.5, 0]
      if (u < 0.12) return [mix(0, 1.6, u / 0.12), R, 0]
      if (u < 0.22) return salto((u - 0.12) / 0.1, [1.6, R], lecho(u), 1.3)
      if (u < 0.62) { const c = lecho(u); c[1] += 0.3 * bulto(u, 0.22, 0.27); return c }
      if (u < 0.8) return salto(tramo(u, 0.62, 0.8), lecho(0.62), [13.6, R, 0.5], 1.7)
      if (u < 0.87) return salto(tramo(u, 0.8, 0.87), [13.6, R, 0.5], [14.6, R, 0.3], 0.35)
      return [mix(14.6, L, tramo(u, 0.87, 1)), R, mix(0.3, 0, tramo(u, 0.87, 1))]
    }
    if (i === 1) return [X + clave(u, [[0, 0], [0.6, 10.15], [0.69, 9.4, salida], [1, L, suave]]), R + 0.5 * bulto(u, 0.6, 0.69), clave(u, [[0.68, 0], [0.78, 1.7, suave], [0.9, 1.7], [1, 0, suave]])]
    if (i === 2) return [X + L * u, R, 0]
    if (i === 3) {
      if (u < 0.1) return [mix(X, X + 3.6, u / 0.1), R, 0]
      if (u < tau(0)) return salto(tramo(u, 0.1, tau(0)), [X + 3.6, R], sobre(0), 1.5)
      if (u < tau(7)) { const k = Math.floor((u - tau(0)) / 0.072); return salto((u - tau(k)) / 0.072, sobre(k), sobre(k + 1), 0.45) }
      if (u < 0.83) return salto(tramo(u, tau(7), 0.83), sobre(7), [X + 14.2, R, 0], 0.8)
      return [mix(X + 14.2, X + L, tramo(u, 0.83, 1)), R, 0]
    }
    if (i === 4) {
      const t = rotar[4](u)
      return [clave(t, [[0, X], [0.2, X + 2], [0.5, XP - 1.15, entrada], [0.6, XP + 0.4], [1, X + L, salida]]), R, 0]
    }
    const salidaRampa = [XR + 1.1, 1.55, 0]
    if (u < 0.24) return [mix(X, XR - 1.5, u / 0.24), R, 0]
    if (u < 0.34) return salto(tramo(u, 0.24, 0.34), [XR - 1.5, R], salidaRampa, 0)
    if (u < 0.66) return salto(tramo(u, 0.34, 0.66), salidaRampa, panza.toArray(), 3)
    const c = panza.toArray(); c[1] += 0.55 * bulto(u, 0.66, 0.77); return c
  }

  const fondo = new THREE.Color(), cam = new THREE.Vector3()
  let antes = 0
  function actualizar(p, aspecto, tiempo) {
    p = clamp(p, 0, 6)
    const [rx, ry, rz] = recorrido(p)
    pelota.position.set(rx, ry, rz)
    // gira lo que avanza; al final queda derecho sobre la panza
    const giro = -rx / R, derecho = Math.round(giro / (PI * 2)) * PI * 2
    bola.rotation.z = mix(giro, derecho, suave(tramo(p, 5.66, 5.8)))

    // Rueda
    const u0 = clamp(p)
    const cx = camionX(u0)
    eje.position.x = cx + 1.05 * S0
    eje.rotation.z = clave(u0, [[0.55, 0], [0.66, -0.36, salida], [0.74, -0.36], [0.84, 0, entrada], [0.88, -0.05, salida], [0.92, 0, entrada]])
    for (const r of ruedas) r.rotation.z = -(cx - 4.6) / (0.36 * S0)
    tolva.rotation.z = clave(u0, [[0.6, 0], [0.7, -0.42, salida], [0.82, -0.42], [0.94, 0, suave]])
    carga.forEach((c, i) => {
      const b = cargaBase[i], t = tramo(u0, 0.63 + i * 0.015, 0.83 + i * 0.015)
      const [x, y, z] = salto(t, [b.x, b.y, b.z], [b.x + 2.5 + i * 0.32, i === 3 ? -0.47 : -0.5, i % 2 ? -0.7 : 0.75], 0.9)
      c.position.set(x, y, z)
      if (i < 3) c.rotation.set(t * PI * (i % 2 ? 1 : -1), 0, -t * PI)
    })

    // Arma: la torre cae aro por aro
    const tt = p - 1
    const finales = [null, [2, 0.34, -1.6], [2.7, 0.29, -0.2], null, [1.7, 0.46, -2.6]]
    piezas.forEach(({ o, base }, k) => {
      if (k === 0) { o.rotation.z = 0.12 * bulto(tt, 0.6, 0.72) * (1 - tramo(tt, 0.66, 0.72)); return }
      if (k === 3) { // el aro turquesa vuela al interruptor
        const a = [base.x, base.y, 0], meta = [(palanca.position.x - 0.1 - XT) / S1, 2.2 / S1, -0.8 / S1]
        const t = tramo(p, 1.66, 2.02), cae = tramo(p, 2.02, 2.22)
        const [x, y, z] = cae ? salto(entrada(cae), meta, [meta[0] - 0.9, 0.14, 0.2], 0.2) : salto(t, a, meta, 1.2)
        o.position.set(x, y, z); o.rotation.set(t * PI * 2.5 * (1 - cae), 0, -t * PI * 2 * (1 - cae))
        return
      }
      const orden = { 4: 0, 2: 1, 1: 2 }[k], t = tramo(tt, 0.6 + orden * 0.045, 0.76 + orden * 0.05)
      const [x, y, z] = salto(t, [base.x, base.y, 0], [finales[k][0] / S1 * 0.9, finales[k][1] / S1, finales[k][2] / S1], 0.7 - orden * 0.15)
      o.position.set(x, y + 0.12 * bulto(tt, 0.76 + orden * 0.05, 0.82 + orden * 0.05), z)
      if (k < 4) o.rotation.z = -PI * 2 * suave(t)
    })

    // Brilla
    const noche = suave(tramo(p, 2.0, 2.13)) * (1 - suave(tramo(p, 2.93, 3.07)))
    botonInt.position.z = 0.26 - 0.12 * suave(tramo(p, 2.0, 2.04))
    placaInt.rotation.z = 0.12 * bulto(p, 2.02, 2.1)
    sol.intensity = mix(2.3, 0.45, noche); cielo.intensity = mix(1.15, 0.32, noche)
    escena.environmentIntensity = mix(0.38, 0.12, noche)
    const u2 = p - 2
    for (const l of lamparas) {
      const v = noche * suave(tramo(u2, l.ini, l.ini + 0.1))
      l.o.userData.luz(v); l.punto.intensity = v * 14; l.halo.material.opacity = v * 0.45
    }
    const vh = noche * suave(tramo(u2, 0.52, 0.64))
    matHaz.opacity = vh * 0.2; mancha.material.opacity = vh * 0.55
    const meta = cam.set(Math.min(rx + 2.6, 3 * L + 2), 0.05, 0.3)
    haz.lookAt(meta); haz.scale.set(1, 1, haz.position.distanceTo(meta))
    mancha.position.set(meta.x, 0.03, 0.3)

    // Crea
    const u3 = p - 3
    teclas.forEach((t, i) => {
      const d = u3 - tau(i), activa = d >= 0 && d < 0.2
      t.position.y = 0.3 - 0.085 * bulto(d, 0, 0.09)
      t.userData.mat.emissiveIntensity = activa ? 0.75 * (1 - d / 0.2) : 0
      const o = ondas[i]; o.visible = d >= 0 && d < 0.16
      if (o.visible) { o.scale.setScalar(0.3 + salida(d / 0.16) * 2.1); o.material.opacity = 0.9 * (1 - d / 0.16) }
      if (antes - 3 < tau(i) && u3 >= tau(i) && p - antes < 0.3) nota(NOTAS[i])
    })

    // Gira
    const u4 = clamp(p - 4), t4 = rotar[4](u4)
    for (const n of pinos) {
      const t = tramo(t4, 0.5 + n.i * 0.01, 0.74 + n.i * 0.012)
      const [x, y, z] = salto(t, n.base.toArray(), n.fin, t ? 1.5 - (n.i % 3) * 0.3 : 0)
      n.o.position.set(x, y + 0.3 * bulto(t4, 0.74 + n.i * 0.012, 0.82 + n.i * 0.012), z)
      n.o.rotation.z = n.giro * t
      n.o.rotation.x = t * (n.fin[2] > 0 ? 0.25 : -0.25)
    }

    // Invitados
    const u5 = p - 5
    const hunde = bulto(u5, 0.65, 0.73)
    oso.userData.partes.panza.scale.set(1 + hunde * 0.06, 1.12 - hunde * 0.12, 0.72 - hunde * 0.1)
    oso.userData.guiña(bulto(u5, 0.8, 0.96) ** 0.4)
    pelota.userData.guiña(bulto((tiempo % 4) / 4, 0.82, 0.92))
    lamparas[1].o.userData.guiña(bulto(u2, 0.55, 0.68))

    if ((antes < 1.6 && p >= 1.6) || (antes < 2.02 && p >= 2.02) || (antes < 4.6 && p >= 4.6)) golpe(3)
    antes = p

    // Cámara a ras de repisa, con la repisa en el sexto inferior
    camara.aspect = aspecto
    const vertical = aspecto < 0.85, medio = vertical ? 3.5 : clamp(4.3 * aspecto, 6, 8.2)
    const mitad = Math.tan((camara.fov * PI) / 360)
    let D = Math.max(13, medio / (mitad * aspecto))
    D *= 1 - 0.17 * suave(tramo(u4, 0.34, 0.48)) * (1 - suave(tramo(u4, 0.7, 0.86)))
    const alto = D * (vertical ? 0.17 : 0.23)
    const sube = Math.max(0, ry - 3) * 0.6 + (p > 5 ? suave(tramo(u5, 0.45, 0.66)) * 0.8 : 0)
    const lado = vertical ? 0.6 : medio * 0.19
    const x = mix(rx - lado, XO - lado * 1.3, suave(tramo(p, 5.4, 5.72)))
    const inclinacion = Math.atan(-alto / (D - 2.4)) + Math.atan(0.667 * mitad)
    camara.position.set(x, alto + sube, D)
    camara.lookAt(x, alto + sube + D * Math.tan(inclinacion), 0)
    camara.updateProjectionMatrix()

    sol.position.set(x - 8, 8, 6); sol.target.position.set(x, 0, -1)
    colorEn(p, (c) => c, escena.background)
    colorEn(p, (c) => REPISAS[c], canto.color)
    filo.color.copy(canto.color).lerp(new THREE.Color('#fff'), 0.3)
    fondo.copy(escena.background)
  }
  return { escena, camara, actualizar }
}

let brillo_
function resplandor() {
  if (brillo_) return brillo_
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,214,130,1)'); r.addColorStop(1, 'rgba(255,214,130,0)')
  g.fillStyle = r; g.fillRect(0, 0, 128, 128)
  return (brillo_ = new THREE.CanvasTexture(c))
}
