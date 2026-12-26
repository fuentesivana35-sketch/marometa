// Caída por la "o": anillos de color y juguetes a medio giro. t de 0 a 1.
import { THREE, COLOR, toro, ambientar } from './kit.js'
import { crear, rolo } from './juguetes.js'
import { tramo, suave, mix, entrada } from './util.js'

export function crearTunel(renderer, { movil }) {
  const escena = new THREE.Scene()
  const naranja = new THREE.Color(COLOR.naranja)
  const camara = new THREE.PerspectiveCamera(55, 1, 0.3, 90)
  const { sol } = ambientar(renderer, escena, { sombra: 512 })
  sol.castShadow = false
  const colores = [COLOR.limon, COLOR.turquesa, COLOR.rosa, COLOR.indigo, COLOR.leche, COLOR.azul, COLOR.naranja]
  const anillos = Array.from({ length: movil ? 18 : 24 }, (_, i) => {
    const m = new THREE.Mesh(toro(5.6, 1.25), new THREE.MeshBasicMaterial({ color: colores[i % colores.length], toneMapped: false }))
    m.position.z = -i * (movil ? 3.6 : 2.8); escena.add(m); return m
  })
  const lista = ['camion-mudanza', 'robot-tamal', 'torre-pila', 'carro-bolillo', 'oso-siesta', 'faro-despierto', 'nube-siesta', 'lampara-hongo']
  const juguetes = lista.slice(0, movil ? 5 : 8).map((id, i) => {
    const o = new THREE.Group(), j = crear(id)
    const c = new THREE.Box3().setFromObject(j).getCenter(new THREE.Vector3()); j.position.sub(c); o.add(j)
    const a = i * 2.4 + 0.6, cerca = i % 3 === 1, r = cerca ? 2.5 : 3.3
    o.userData = { a, r, z: -7 - i * (movil ? 8.5 : 6), s: cerca ? 0.75 : 0.62 }
    escena.add(o); return o
  })
  const pelota = rolo(0.6); pelota.userData.partes.bola.position.y = 0; escena.add(pelota)

  function actualizar(t, aspecto, tiempo) {
    camara.aspect = aspecto
    camara.fov = aspecto < 0.85 ? 72 : 55
    camara.updateProjectionMatrix()
    const z = mix(9, -52, t)
    camara.position.set(0, 0, z)
    const abre = entrada(tramo(t, 0.76, 1))
    escena.background = t > 0.76 ? null : naranja
    anillos.forEach((a, i) => { a.scale.setScalar(1 + abre * 3.2); a.rotation.z = i * 0.3 })
    for (const o of juguetes) {
      const u = o.userData, giro = (z - u.z) * 0.09
      const k = Math.min(1, aspecto * 1.1)
      o.position.set(Math.cos(u.a) * u.r * Math.max(k, 0.55), Math.sin(u.a) * u.r * 0.85, u.z)
      o.rotation.set(0.25, giro, u.a * 0.3 + giro * 0.5)
      o.scale.setScalar(u.s * (1 - abre))
    }
    pelota.position.set(Math.sin(t * 9) * 0.5, -0.9 + Math.sin(t * 13) * 0.25, z - 7.5)
    pelota.userData.partes.bola.rotation.z = -t * 16
    pelota.scale.setScalar(1 - suave(tramo(t, 0.74, 0.9)))
    pelota.userData.guiña(Math.max(0, Math.sin(tiempo * 2)) ** 20)
  }
  return { escena, camara, actualizar }
}
