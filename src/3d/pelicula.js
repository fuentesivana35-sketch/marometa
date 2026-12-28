// Director: un solo canvas y un solo desplazamiento. s se mide en pantallas recorridas.
import { THREE, COLOR, crearRenderer, ambientar } from './kit.js'
import { rolo } from './juguetes.js'
import { crearCadena } from './cadena.js'
import { crearTunel } from './tunel.js'
import { clamp, mix, tramo, suave, salida, entrada, bulto } from './util.js'
import { porId, lineaDe, pesos, CADENA } from '../catalogo.js'
import { HUECO_O, CAJA } from '../logo.js'
import { tono, golpe } from '../sonido.js'
import { RITMO } from '../portada.js'

const S = { tunel: 0.9, cadena: 3, juego: 12, aterriza: 13.5, fin: 15 }
const $ = (q) => document.querySelector(q)

export async function iniciarPelicula({ calma, irA, verLinea, portada }) {
  const lienzo = $('#lienzo'), escenario = $('.escenario'), mundo = $('#mundo'), tienda = $('#tienda-linea')
  const cubierta = $('.portada'), logo = $('#portada-logo'), texto = $('.portada__texto'), velo = $('#velo'), ficha = $('#ficha'), hud = $('#juego')
  const movil = matchMedia('(max-width: 760px), (pointer: coarse)').matches
  const renderer = crearRenderer(lienzo, { alpha: true, preserveDrawingBuffer: calma })
  renderer.setClearColor(0x000000, 0)

  const cadena = crearCadena(renderer, { movil, nota: (f) => tono(f, 0.7, 0.14), golpe })
  const tunel = crearTunel(renderer, { movil })
  // la física pesa: se descarga aparte, sin frenar la película
  let juego = null
  const listo = import('./voltereta.js').then((m) => m.crearJuego(renderer, { movil, golpe })).then((j) => {
    juego = j
    if (ancho) acomodarJuego()
    return j
  })
  if (calma) await listo

  // Rolo sobre la portada, medido en píxeles
  const plano = new THREE.Scene(), ojo = new THREE.OrthographicCamera(0, 1, 0, -1, 1, 4000)
  ojo.position.z = 2000
  const luces = ambientar(renderer, plano, { sombra: 256 }); luces.sol.castShadow = false
  const viajero = rolo(1); viajero.userData.partes.bola.position.y = 0; plano.add(viajero)

  let ancho = 0, alto = 0, nivel = 0
  const calidad = () => [Math.min(devicePixelRatio, movil ? 1.6 : 1.75), 1.2, 0.9][nivel]
  function medir(forzar) {
    const w = escenario.clientWidth, h = escenario.clientHeight
    if (!forzar && w === ancho && h === alto) return
    const cambioAncho = w !== ancho
    ancho = w; alto = h
    renderer.setPixelRatio(calidad()); renderer.setSize(w, h, false)
    Object.assign(ojo, { left: 0, right: w, top: 0, bottom: -h }); ojo.updateProjectionMatrix()
    // en celular la barra del navegador cambia el alto: no reiniciar la física por eso
    if (cambioAncho || !movil) acomodarJuego()
  }

  let salidaRolo = 0
  // mide el texto y los botones para que los juguetes nunca los tapen
  function acomodarJuego() {
    if (!juego) return
    const oculto = hud.hidden
    hud.hidden = false
    const texto_ = hud.querySelector('.juego__texto'), botones = hud.querySelector('.juego__botones')
    const arriba = (texto_.offsetTop + texto_.offsetHeight + 16) / alto
    const abajo = (hud.offsetHeight - botones.offsetTop + 8) / alto
    hud.hidden = oculto
    juego.redimensionar(ancho / alto, arriba, abajo)
  }

  function enPortada(s, ahora) {
    const zoom = entrada(tramo(s, 0.48, S.tunel))
    const r = logo.querySelector('svg').getBoundingClientRect(), e = escenario.getBoundingClientRect()
    // centro y radio de la "o" sin el acercamiento
    const w = logo.offsetWidth, h = (w * CAJA[3]) / CAJA[2]
    const baseX = ancho / 2 - w / 2, baseY = alto - (alto * 0.1666 + alto * (movil ? 0.03 : 0.02)) - h
    const ox = baseX + ((HUECO_O[0] - CAJA[0]) / CAJA[2]) * w, oy = baseY + ((HUECO_O[1] - CAJA[1]) / CAJA[3]) * h
    const or = (HUECO_O[2] / CAJA[2]) * w
    const k = Math.pow((Math.hypot(ancho, alto) * 0.75) / or, zoom)
    logo.style.transform = zoom ? `translate(${(ancho / 2 - ox) * suave(zoom)}px, ${(alto / 2 - oy) * suave(zoom)}px) scale(${k})` : ''
    texto.style.opacity = 1 - tramo(s, 0.15, 0.45)
    texto.style.visibility = s > 0.45 ? 'hidden' : ''
    cubierta.style.visibility = ''

    const radio = clamp(ancho * 0.045, 30, 62), piso = alto * 0.8334
    let x, y, rr = radio, giro, ver = true
    if (s < 0.06) { // sale rodando de la "e"
      salidaRolo ||= Math.max(portada.inicio + 2.15 / RITMO, ahora)
      const t = tramo(ahora - salidaRolo, 0, 0.85)
      x = mix(ancho / 2, ancho + radio * 2, entrada(t)); y = piso - radio; giro = -x / radio; ver = t > 0 && t < 1
    } else { // vuelve y entra por la "o"
      const t = tramo(s, 0.06, 0.42), t2 = tramo(s, 0.42, 0.56)
      x = mix(-radio * 2, ox - or * 3.5, t); y = piso - radio; giro = -x / radio
      if (t2 > 0) { const a = ox - or * 3.5; x = mix(a, ox, t2); y = mix(piso - radio, oy, t2) - 4 * alto * 0.12 * t2 * (1 - t2); rr = mix(radio, or * 0.75, t2); giro = -a / radio - t2 * 6 }
      ver = s < 0.56
    }
    viajero.visible = ver
    viajero.position.set(x, -y, 0); viajero.scale.setScalar(rr); viajero.userData.partes.bola.rotation.z = giro
    if (ver) renderer.render(plano, ojo)
  }

  let actual = -1
  function ponerFicha(p) {
    const i = Math.min(5, Math.floor(p)), u = p - i
    const ver = p > 0 && u > (i === 2 ? 0.16 : 0.08) && (u < 0.93 || i === 5)
    if (i !== actual && p >= 0) {
      actual = i
      const j = porId[CADENA[i]], l = lineaDe(j)
      ficha.style.setProperty('--linea', l.color)
      ficha.innerHTML = `<p class="ficha__linea">Línea ${l.nombre}</p><h2>${j.nombre}</h2><p><span class="ficha__edad">${j.edad}+</span>${j.texto}</p>
        <div class="ficha__pie"><span class="precio">${pesos(j.precio)}</span><button type="button" class="boton boton--chico" data-linea="${l.id}">Ver línea</button></div>`
    }
    ficha.classList.toggle('ficha--fuera', !ver)
    ficha.inert = !ver
  }
  ficha.addEventListener('click', (e) => { const b = e.target.closest('[data-linea]'); if (b) verLinea(b.dataset.linea) })

  const rects = () => {
    const r = {}, top = escenario.getBoundingClientRect().top, s = posicion()
    const falta = (S.fin - s) * alto
    for (const li of tienda.querySelectorAll('.tarjeta')) {
      const c = li.firstElementChild.getBoundingClientRect()
      if (c.top - falta < alto * 0.92 && c.bottom - falta > 60) r[li.dataset.id] = { left: c.left, top: c.top - top, width: c.width, height: c.height }
    }
    return r
  }
  const posicion = () => -mundo.getBoundingClientRect().top / (alto || 1)

  function cuadro(s, dt, ahora) {
    const aspecto = ancho / alto
    const enJuego = s >= S.juego && s < S.aterriza, b = tramo(s, S.aterriza + 0.5, S.fin - 0.05)
    escenario.classList.toggle('escenario--encima', s > S.aterriza + 0.5 && s < S.fin)
    cubierta.style.visibility = s < S.tunel ? '' : 'hidden'
    hud.hidden = !enJuego
    escenario.classList.toggle('escenario--juego', enJuego)
    ficha.hidden = !(s >= S.cadena - 0.05 && s < S.juego - 0.1)
    tienda.style.setProperty('--foto', s >= S.fin - 0.02 ? 1 : suave(tramo(b, 0.82, 1)))
    lienzo.style.opacity = 1 - suave(tramo(b, 0.86, 1))
    velo.style.background = COLOR.azul
    velo.style.opacity = bulto(s, S.juego - 0.18, S.juego + 0.18) ** 0.6
    renderer.autoClear = true

    if (s < S.tunel) { renderer.clear(); enPortada(s, ahora) }
    else if (s < S.cadena) {
      const t = tramo(s, S.tunel, S.cadena)
      tunel.actualizar(t, aspecto, ahora)
      if (t > 0.76) { // los anillos se abren y aparece la repisa
        cadena.actualizar(0, aspecto, ahora); renderer.render(cadena.escena, cadena.camara)
        renderer.autoClear = false; renderer.clearDepth()
      }
      renderer.render(tunel.escena, tunel.camara)
    } else if (s < S.juego) {
      const p = clamp((s - S.cadena) / 1.5, 0, 6)
      cadena.actualizar(p, aspecto, ahora); renderer.render(cadena.escena, cadena.camara)
      ponerFicha(p)
    } else if (!juego) {
      renderer.setClearColor(COLOR.azul, 1); renderer.clear(); renderer.setClearColor(0x000000, 0)
    } else if (s < S.aterriza) {
      juego.actualizar(dt); renderer.render(juego.escena, juego.camara)
    } else {
      juego.aterrizar(tramo(s, S.aterriza, S.aterriza + 0.55), b, b > 0 ? rects() : {}, ancho, alto)
      renderer.render(juego.escena, juego.camara)
    }
  }

  // ── Botones y dedos ──
  const yDe = (s) => mundo.getBoundingClientRect().top + scrollY + s * alto
  document.querySelector('[data-voltear]').addEventListener('click', () => {
    irA(yDe(S.juego + 0.5))
    listo.then(() => setTimeout(() => juego.voltear(), calma ? 0 : 1300))
  })
  $('#voltear').addEventListener('click', () => juego?.voltear())
  $('#ordenar').addEventListener('click', () => juego?.ordenar())
  $('#seguir').addEventListener('click', () => irA(tienda))

  const ndc = (e) => { const r = lienzo.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1] }
  const jugando = () => { const s = posicion(); return s >= S.juego - 0.05 && s < S.aterriza }
  let inicio = null
  lienzo.addEventListener('pointerdown', (e) => {
    if (!jugando() || !juego?.agarrar(...ndc(e))) return
    inicio = { x: e.clientX, y: e.clientY, t: performance.now() }
    lienzo.setPointerCapture(e.pointerId); lienzo.style.cursor = 'grabbing'
  })
  lienzo.addEventListener('pointermove', (e) => {
    if (juego?.agarrando) juego.arrastrar(...ndc(e))
    else if (juego && jugando() && e.pointerType === 'mouse') lienzo.style.cursor = juego.tocar(...ndc(e)) ? 'grab' : ''
  })
  const fin = (e) => {
    if (!juego?.agarrando) return
    const toque = e.type === 'pointerup' && inicio && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) < 8 && performance.now() - inicio.t < 350
    juego.soltar(toque); lienzo.style.cursor = ''
  }
  lienzo.addEventListener('pointerup', fin); lienzo.addEventListener('pointercancel', fin)
  // en celular: tocar un juguete lo mueve; fuera de ellos el scroll es normal
  lienzo.addEventListener('touchstart', (e) => { if (jugando() && juego?.tocar(...ndc(e.touches[0]))) e.preventDefault() }, { passive: false })
  lienzo.addEventListener('touchmove', (e) => { if (juego?.agarrando) e.preventDefault() }, { passive: false })

  medir(true)

  if (calma) return imagenesFijas()

  let antes = performance.now(), lentos = 0, cuadros = 0, suma = 0
  function ciclo() {
    const ahora = performance.now(), ms = ahora - antes
    antes = ahora
    medir()
    const s = posicion()
    if (document.hidden || s > S.fin + 0.05) { tienda.style.setProperty('--foto', 1); escenario.classList.remove('escenario--encima'); return }
    cuadro(Math.max(0, s), Math.min(ms / 1000, 0.05), ahora / 1000)
    // baja la calidad si el equipo no alcanza
    if (ms < 250) { suma += ms; cuadros++ }
    if (cuadros >= 90) {
      lentos = suma / cuadros > 24 ? lentos + 1 : 0
      suma = cuadros = 0
      if (lentos >= 2 && nivel < 2) {
        nivel++; lentos = 0
        if (nivel === 2) renderer.shadowMap.enabled = false
        medir(true)
      }
    }
  }
  // que los materiales se compilen antes de necesitarlos
  cadena.actualizar(0, ancho / alto, 0)
  renderer.compile(cadena.escena, cadena.camara)
  const { gsap } = await import('gsap')
  gsap.ticker.add(ciclo)
  window.__marometa = { get juego() { return juego }, posicion, get nivel() { return nivel } }

  // ── Movimiento reducido: cada escena es una imagen fija ──
  function imagenesFijas() {
    const tomar = (s) => { cuadro(s, 0.016, 0); return renderer.domElement.toDataURL('image/jpeg', 0.88) }
    const figura = (src, alt, extra = '') => { const f = document.createElement('figure'); f.className = 'cuadro'; f.innerHTML = `<img src="${src}" alt="${alt}">${extra}`; mundo.append(f); return f }
    figura(tomar(S.tunel + 0.9), 'Rolo cae por un túnel de anillos de colores entre juguetes')
    ;[0.4, 0.45, 0.82, 0.55, 0.62, 0.9].forEach((u, i) => {
      const src = tomar(S.cadena + (i + u) * 1.5)
      const copia = ficha.cloneNode(true)
      copia.removeAttribute('id'); copia.hidden = false; copia.classList.remove('ficha--fuera'); copia.inert = false
      const f = figura(src, `Rolo junto a ${porId[CADENA[i]].nombre}`)
      copia.addEventListener('click', (e) => e.target.closest('[data-linea]') && verLinea(lineaDe(porId[CADENA[i]]).id))
      f.append(copia)
    })
    cuadro(S.juego + 0.5, 0.016, 0)
    const derecha = renderer.domElement.toDataURL('image/jpeg', 0.88)
    juego.voltear()
    for (let i = 0; i < 260; i++) juego.actualizar(1 / 60)
    renderer.render(juego.escena, juego.camara)
    const cabeza = renderer.domElement.toDataURL('image/jpeg', 0.88)
    const f = figura(derecha, 'Los juguetes en la tienda', '<figcaption><h2>Dale la vuelta.</h2><button type="button" class="boton">Dale la vuelta</button></figcaption>')
    let v = false
    f.querySelector('button').addEventListener('click', () => { v = !v; f.querySelector('img').src = v ? cabeza : derecha })
    document.querySelector('[data-voltear]').onclick = () => f.scrollIntoView()
    hud.hidden = true; ficha.hidden = true; cubierta.style.visibility = ''; logo.style.transform = ''; texto.style.opacity = 1; texto.style.visibility = ''
    tienda.style.setProperty('--foto', 1)
    renderer.dispose()
  }
}
