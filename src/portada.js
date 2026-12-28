// La "e" sola: cae, da la marometa y todo se prende en naranja. Menos de 3 segundos, sin 3D.
import { gsap } from 'gsap'
import { COLOR } from './catalogo.js'
import { logoSVG, eSVG, CAJA, HUECO_O } from './logo.js'

// la entrada completa dura 2.75 s entre RITMO
export const RITMO = 2

export function iniciarPortada({ calma }) {
  const logo = document.querySelector('#portada-logo'), e = document.querySelector('#portada-e')
  logo.innerHTML = logoSVG(COLOR.leche, COLOR.limon)
  e.innerHTML = eSVG(COLOR.limon)
  logo.style.transformOrigin = `${((HUECO_O[0] - CAJA[0]) / CAJA[2]) * 100}% ${((HUECO_O[1] - CAJA[1]) / CAJA[3]) * 100}%`
  const cuarto = document.querySelector('.portada__cuarto'), luz = document.querySelector('.portada__luz')
  const texto = document.querySelectorAll('.portada__texto > :not(h1)'), eLogo = logo.querySelector('.logo-e')
  if (calma) return { terminar() {}, inicio: -10 }

  const destino = () => {
    const a = eLogo.getBoundingClientRect(), b = e.getBoundingClientRect()
    return { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), s: a.width / b.width }
  }
  let meta
  const t = gsap.timeline({ defaults: { ease: 'power3.out' } })
  t.set(eLogo, { opacity: 0 })
    .set(e, { rotation: 180, y: () => -innerHeight * 0.75 })
    .to(e, { y: 0, duration: 0.55, ease: 'back.out(1.1)' }, 0.05)
    .to(luz, { opacity: 1, duration: 0.3 }, 0)
    .to(e, { keyframes: { y: [0, -170, 0], easeEach: 'power2.inOut' }, duration: 0.75 }, 0.75)
    .to(e, { rotation: 720, duration: 0.75, ease: 'power2.inOut' }, 0.75)
    .to(cuarto, { clipPath: 'circle(0% at 50% 58%)', duration: 0.55, ease: 'power2.inOut' }, 1.5)
    .add(() => (meta = destino()), 1.95)
    .to(e, { x: () => (meta ||= destino()).x, y: () => (meta ||= destino()).y, scale: () => (meta ||= destino()).s, duration: 0.6 }, 2)
    .fromTo(logo, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 2.15)
    .set(eLogo, { opacity: 1 }, 2.65)
    .set(e, { autoAlpha: 0 }, 2.65)
    .fromTo(texto, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, 2.1)
  t.timeScale(RITMO)
  const terminar = () => t.progress() < 1 && t.progress(1)
  if (scrollY > 40) terminar()
  addEventListener('scroll', () => scrollY > 40 && terminar(), { passive: true })
  return { terminar, inicio: performance.now() / 1000 }
}
