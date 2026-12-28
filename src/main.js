import './sistema.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { DIRECCION, AVISO_PIE, COLOR } from './catalogo.js'
import { logoSVG, eSVG } from './logo.js'
import { iniciarTienda, verLinea } from './tienda.js'
import { iniciarVisita } from './visitanos.js'
import { alternarSonido } from './sonido.js'
import { iniciarPortada } from './portada.js'

gsap.registerPlugin(ScrollTrigger)
const $ = (s) => document.querySelector(s)
const raiz = document.documentElement
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches

// Lo primero es la tienda: no depende del 3D
// por debajo de 120 px el book pide usar el símbolo solo
const angosto = matchMedia('(max-width: 640px)')
const ponerLogo = () => ($('[data-logo]').innerHTML = angosto.matches ? eSVG(COLOR.naranja, 'role="img" aria-label="marometa"') : logoSVG(COLOR.naranja, COLOR.indigo))
angosto.addEventListener('change', ponerLogo); ponerLogo()
$('#pie').innerHTML = `<div class="pie__logo">${logoSVG()}</div>
  <nav aria-label="Pie"><a href="#mundo">La película</a><a href="#tienda-linea">Ir a la tienda</a><a href="#visitanos">Tienda</a></nav>
  <address>${DIRECCION.join('<br>')}</address>
  <p class="pie__aviso">${AVISO_PIE}</p>`
const altavoz = (on) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/>${on ? '<path d="M17 9a4 4 0 0 1 0 6M20 6a8 8 0 0 1 0 12"/>' : '<path d="m17 9 5 6m0-6-5 6"/>'}</svg>`
const son = $('#sonido')
son.innerHTML = altavoz(false); son.setAttribute('aria-label', 'Encender sonido')
son.addEventListener('click', () => {
  const on = alternarSonido()
  son.innerHTML = altavoz(on); son.setAttribute('aria-pressed', String(on)); son.setAttribute('aria-label', on ? 'Apagar sonido' : 'Encender sonido')
})

// Desplazamiento suave
let lenis = null
if (!calma) {
  lenis = new Lenis({ lerp: 0.12, anchors: false, prevent: (n) => n.closest?.('dialog') })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
}
const irA = (destino) => {
  const y = typeof destino === 'number' ? destino : destino.getBoundingClientRect().top + scrollY
  lenis ? lenis.scrollTo(y, { duration: 1.1, force: true }) : scrollTo(0, y)
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]')
  if (!a) return
  const t = $(a.getAttribute('href'))
  if (!t) return
  e.preventDefault()
  // saltos largos sin recorrer toda la película
  const y = t.getBoundingClientRect().top + scrollY
  if (lenis && Math.abs(y - scrollY) < innerHeight * 2) irA(y); else { lenis?.scrollTo(y, { immediate: true, force: true }); scrollTo(0, y) }
  t.focus({ preventScroll: true })
})

const menu = $('.menu')
const solida = () => menu.classList.toggle('menu--solida', $('#tienda-linea').getBoundingClientRect().top < 2)
addEventListener('scroll', solida, { passive: true }); requestAnimationFrame(solida)

if (calma) raiz.classList.add('fija')
const portada = iniciarPortada({ calma })

// la tienda se dibuja justo después del primer cuadro, para no frenar la portada
let tiendaPuesta = false
const ponerTienda = () => { if (!tiendaPuesta) { tiendaPuesta = true; iniciarTienda() } }
if (location.hash) ponerTienda()
else requestAnimationFrame(() => setTimeout(ponerTienda, 0))

// La tienda física y el 3D pesan: se arman con el primer gesto de la persona (o a los 12 s),
// para que la portada se pinte y responda sin esperarlos.
const GESTOS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown', 'scroll', 'click']
const primerGesto = new Promise((seguir) => {
  let reloj = 0
  const ya = () => { clearTimeout(reloj); GESTOS.forEach((g) => removeEventListener(g, ya, true)); seguir() }
  GESTOS.forEach((g) => addEventListener(g, ya, { capture: true, passive: true }))
  addEventListener('load', () => (reloj = setTimeout(ya, 12000)), { once: true })
  if (scrollY > 40 || location.hash) ya()
})

// si tocan "Dale la vuelta" antes de que la película esté lista, el toque se repite al terminar
const voltear = $('[data-voltear]')
let pendiente = false
const esperar = () => (pendiente = true)
voltear.addEventListener('click', esperar)

if (!calma) raiz.classList.add('con-pelicula')

async function pelicula() {
  if (!document.createElement('canvas').getContext('webgl2')) throw new Error('sin WebGL2')
  const { iniciarPelicula } = await import('./3d/pelicula.js')
  await iniciarPelicula({ calma, irA, portada, verLinea: (id) => { verLinea(id); irA($('#tienda-linea')) } })
}

// si el gesto llega a media entrada, se deja terminar para que no dé tirones
const finEntrada = () => new Promise((s) => setTimeout(s, scrollY > 40 ? 0 : Math.max(0, portada.inicio * 1000 + 1500 - performance.now())))

primerGesto.then(finEntrada).then(() => {
  ponerTienda()
  try { iniciarVisita() } catch (e) { console.error(e) }
  $('#carga').classList.add('carga--activa')
  return pelicula()
}).then(() => {
  voltear.removeEventListener('click', esperar)
  if (pendiente) voltear.click()
}).catch((e) => {
  console.error(e)
  voltear.removeEventListener('click', esperar)
  raiz.classList.remove('con-pelicula')
  raiz.classList.add('sin3d')
  portada.terminar()
  voltear.addEventListener('click', () => irA($('#tienda-linea')))
  if (pendiente) voltear.click()
}).finally(() => { $('#carga').remove(); ScrollTrigger.refresh() })
