// Visor girable. Un solo renderer compartido; cada visor copia su cuadro a un canvas 2D.
import { THREE, crearRenderer, ambientar, piso } from './kit.js'
import { crear } from './juguetes.js'

let taller
function obtenerTaller() {
  if (taller) return taller
  const renderer = crearRenderer(document.createElement('canvas'), { alpha: true, preserveDrawingBuffer: true })
  const escena = new THREE.Scene()
  ambientar(renderer, escena, { sombra: 1024, alcance: 5 })
  piso(escena)
  const camara = new THREE.PerspectiveCamera(26, 1, 0.1, 80)
  return (taller = { renderer, escena, camara })
}

const YAW = { 'camion-mudanza': -0.6, 'carro-bolillo': -0.55, 'xilofono-ocho': -0.3, 'arcos-para-armar': -0.18 }

export function crearVisor(canvas, id, { giro = YAW[id] ?? -0.25 } = {}) {
  const t = obtenerTaller()
  const juguete = crear(id), eje = new THREE.Group()
  const limites = new THREE.Box3().setFromObject(juguete)
  const centro = limites.getCenter(new THREE.Vector3()), tam = limites.getSize(new THREE.Vector3())
  juguete.position.set(-centro.x, 0, -centro.z)
  eje.add(juguete)
  const radio = Math.max(Math.hypot(tam.x, tam.z), tam.y * 1.12)
  let angulo = giro, alzada = 0.3, abajo = null, sucio = true, muerto = false
  const ctx = canvas.getContext('2d')

  function pintar() {
    const w = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)), h = Math.round(canvas.clientHeight * Math.min(devicePixelRatio, 2))
    if (!w || !h) return
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    t.renderer.setSize(w, h, false)
    t.camara.aspect = w / h
    const d = (radio / 2 / Math.tan((t.camara.fov * Math.PI) / 360)) * 1.18 * Math.max(1, h / w)
    t.camara.position.set(0, tam.y / 2 + Math.sin(alzada) * d, Math.cos(alzada) * d)
    t.camara.lookAt(0, tam.y * 0.46, 0)
    t.camara.updateProjectionMatrix()
    eje.rotation.y = angulo
    t.escena.add(eje)
    t.renderer.render(t.escena, t.camara)
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(t.renderer.domElement, 0, 0)
    t.escena.remove(eje)
  }
  const ciclo = () => { if (muerto) return; if (sucio) { sucio = false; pintar() } requestAnimationFrame(ciclo) }
  const mover = (dx, dy) => { angulo += dx; alzada = Math.min(0.9, Math.max(0.05, alzada + dy)); sucio = true }
  canvas.tabIndex = 0
  canvas.style.touchAction = 'pan-y'
  canvas.addEventListener('pointerdown', (e) => { abajo = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId) })
  canvas.addEventListener('pointermove', (e) => { if (!abajo) return; mover((e.clientX - abajo[0]) * 0.012, (e.clientY - abajo[1]) * 0.005); abajo = [e.clientX, e.clientY] })
  canvas.addEventListener('pointerup', () => (abajo = null))
  canvas.addEventListener('pointercancel', () => (abajo = null))
  canvas.addEventListener('keydown', (e) => {
    const paso = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]
    if (paso) { e.preventDefault(); mover(...paso) }
  })
  const obs = new ResizeObserver(() => (sucio = true)); obs.observe(canvas)
  ciclo()
  return { cerrar() { muerto = true; obs.disconnect() } }
}
