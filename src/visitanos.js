// Tienda física ficticia: fachada e interior del book (p. 29-30) dibujados por piezas, y mapa ilustrado.
import { gsap } from 'gsap'
import { COLOR, DIRECCION, AVISO_DIRECCION } from './catalogo.js'
import { LETRAS, E, CAJA, CAJA_E } from './logo.js'

const { naranja, rosa, turquesa, limon, azul, madera, leche, indigo } = COLOR

const logoEn = (x, y, w, letras, e) => `<svg x="${x}" y="${y}" width="${w}" height="${(w * CAJA[3]) / CAJA[2]}" viewBox="${CAJA.join(' ')}"><path fill="${letras}" fill-rule="evenodd" d="${LETRAS}"/><path fill="${e}" fill-rule="evenodd" d="${E}"/></svg>`
const simbolo = (cx, cy, d, color) => `<svg x="${cx - d / 2}" y="${cy - d / 2}" width="${d}" height="${d}" viewBox="${CAJA_E.join(' ')}"><path fill="${color}" fill-rule="evenodd" d="${E}"/></svg>`
const carita = (x, y, s) => `<g fill="${indigo}"><rect x="${x - s * 1.3}" y="${y - s * 0.55}" width="${s * 0.75}" height="${s * 0.24}" rx="${s * 0.12}"/><circle cx="${x + s * 0.9}" cy="${y - s * 0.45}" r="${s * 0.3}"/><path d="M${x - s * 0.7} ${y}a${s * 0.7} ${s * 0.7} 0 0 0 ${s * 1.4} 0z"/></g>`
const bola = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${naranja}"/><path d="M${x - r * 0.93} ${y + r * 0.37}Q${x} ${y + r * 0.75} ${x + r * 0.93} ${y + r * 0.37}A${r} ${r} 0 0 1 ${x - r * 0.93} ${y + r * 0.37}" fill="${rosa}"/>${carita(x, y - r * 0.05, r * 0.3)}`
const casa = (x, y, s) => `<path d="M${x - s} ${y}v${-s * 1.3}l${s} ${-s * 0.8}l${s} ${s * 0.8}v${s * 1.3}z" fill="${rosa}"/><path d="M${x - s * 0.35} ${y}v${-s * 0.5}a${s * 0.35} ${s * 0.35} 0 0 1 ${s * 0.7} 0v${s * 0.5}z" fill="${naranja}"/>${carita(x, y - s * 1.15, s * 0.3)}`
const nube = (x, y, s, c, cara = true) => `<g fill="${c}"><circle cx="${x - s * 0.55}" cy="${y - s * 0.35}" r="${s * 0.42}"/><circle cx="${x + s * 0.05}" cy="${y - s * 0.65}" r="${s * 0.55}"/><circle cx="${x + s * 0.6}" cy="${y - s * 0.35}" r="${s * 0.4}"/><rect x="${x - s * 0.95}" y="${y - s * 0.45}" width="${s * 1.9}" height="${s * 0.45}" rx="${s * 0.22}"/></g>${cara ? carita(x, y - s * 0.45, s * 0.26) : ''}`
const arco = (x, y, s) => [naranja, rosa, limon, turquesa].map((c, i) => { const r = s * (1 - i * 0.22); return `<path d="M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0z" fill="${c}"/>` }).join('')
// foto de un juguete 3D apoyada en (cx, base) dentro de una caja w×h
const juguete = (id, cx, base, w, h) => `<image href="./sprites/${id}.webp" x="${cx - w / 2}" y="${base - h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/>`
const apoyo = (cx, y, rx) => `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="5" fill="${indigo}" opacity=".16"/>`
const exhibir = (id, cx, base, w, h) => apoyo(cx, base, w * 0.42) + juguete(id, cx, base, w, h)

const vitrina = (x, a, b, c, d) => `<g class="pieza">
    <path d="M${x - 12} 494V316a132 92 0 0 1 264 0v178z" fill="${indigo}"/>
    <path d="M${x} 486V318a120 82 0 0 1 240 0v168z" fill="${rosa}"/>
    <path d="M${x + 34} 486l70-230h38l-70 230zM${x + 130} 486l62-204h18l-62 204z" fill="${leche}" opacity=".28"/>
    <rect x="${x}" y="371" width="240" height="9" fill="#E57FA0"/>
  </g>
  <g class="pieza">${exhibir(a, x + 66, 372, 100, 96)}${exhibir(b, x + 174, 372, 100, 96)}</g>
  <g class="pieza">${exhibir(c, x + 66, 483, 108, 98)}${exhibir(d, x + 174, 483, 108, 98)}</g>
  <g class="pieza"><rect x="${x - 22}" y="492" width="284" height="16" rx="8" fill="${madera}"/></g>`

const toldo = (x) => `<g class="pieza">${Array.from({ length: 8 }, (_, i) => `<path d="M${x - 24 + i * 36} 236h36v26a18 18 0 0 1-36 0z" fill="${i % 2 ? leche : turquesa}"/>`).join('')}<rect x="${x - 30}" y="226" width="300" height="14" rx="7" fill="${indigo}"/></g>`
const farol = (x) => `<g class="pieza"><rect x="${x - 3}" y="330" width="6" height="26" fill="${indigo}"/><circle cx="${x}" cy="368" r="26" fill="${limon}" opacity=".3"/><circle cx="${x}" cy="368" r="14" fill="${limon}"/><rect x="${x - 10}" y="350" width="20" height="8" rx="4" fill="${indigo}"/></g>`
const maceta = (x) => `<g class="pieza"><circle cx="${x}" cy="470" r="30" fill="${turquesa}"/><circle cx="${x - 14}" cy="494" r="22" fill="#12918F"/><circle cx="${x + 15}" cy="492" r="23" fill="${turquesa}"/><circle cx="${x - 8}" cy="462" r="6" fill="${rosa}"/><circle cx="${x + 14}" cy="482" r="6" fill="${limon}"/><path d="M${x - 26} 506h52l-8 46h-36z" fill="${madera}"/><rect x="${x - 30}" y="502" width="60" height="11" rx="5" fill="#D9A870"/></g>`
const banderines = Array.from({ length: 21 }, (_, i) => { const x = i * 50, y = 14 + Math.sin((i / 20) * Math.PI * 2) ** 2 * 14; return `<path d="M${x - 14} ${y}h28l-14 28z" fill="${[naranja, limon, turquesa, rosa, azul][i % 5]}"/>` }).join('')

const fachada = `<svg class="fachada" viewBox="0 0 1000 590" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Fachada ilustrada de la tienda Marometa: muro naranja con toldos, dos vitrinas llenas de juguetes y puerta en forma de casa">
  <rect width="1000" height="590" fill="#B9CBFA"/>
  <circle cx="918" cy="92" r="42" fill="${limon}"/>
  <g class="pieza">${nube(72, 150, 62, leche, false)}${nube(948, 210, 48, leche, false)}</g>
  <rect y="548" width="1000" height="42" fill="#F6D9B4"/><path d="M0 569h1000M90 548l-18 42M290 548l-10 42M500 548v42M710 548l10 42M910 548l18 42" stroke="${madera}" stroke-width="2" fill="none"/>
  <g class="pieza"><rect x="102" y="92" width="796" height="456" fill="${naranja}"/><rect x="102" y="514" width="796" height="34" fill="#E2460F"/></g>
  <g class="pieza"><path d="M390 92a110 78 0 0 1 220 0z" fill="${naranja}"/><circle cx="500" cy="57" r="30" fill="${indigo}"/>${simbolo(500, 57, 40, limon)}</g>
  <g class="pieza">${Array.from({ length: 18 }, (_, i) => `<path d="M${90 + i * 45.6} 100a22.8 22.8 0 0 0 45.6 0z" fill="${leche}"/>`).join('')}<rect x="84" y="84" width="832" height="18" rx="9" fill="${leche}"/></g>
  <g class="pieza">${logoEn(275, 132, 450, leche, limon)}</g>
  ${vitrina(135, 'arcos-para-armar', 'torre-pila', 'camion-mudanza', 'robot-tamal')}
  ${vitrina(625, 'lampara-hongo', 'faro-despierto', 'carro-bolillo', 'oso-siesta')}
  ${toldo(135)}${toldo(625)}
  <g class="pieza"><path d="M404 548V322l96-86 96 86v226z" fill="${indigo}"/><path d="M420 548V330l80-71 80 71v218z" fill="${limon}"/></g>
  <g class="adentro"><rect x="440" y="372" width="120" height="176" fill="${leche}"/><path d="M500 372v24" stroke="${indigo}" stroke-width="3"/>${nube(500, 424, 34, turquesa, false)}<rect x="440" y="514" width="120" height="34" fill="${madera}"/>${juguete('oso-siesta', 472, 520, 56, 66)}${juguete('torre-pila', 532, 520, 48, 62)}</g>
  <g class="hoja hoja--i"><rect x="440" y="372" width="60" height="176" fill="${azul}" stroke="${indigo}" stroke-width="4"/><circle cx="470" cy="420" r="18" fill="#B9CBFA" stroke="${indigo}" stroke-width="4"/><circle cx="488" cy="470" r="6" fill="${indigo}"/></g>
  <g class="hoja hoja--d"><rect x="500" y="372" width="60" height="176" fill="${azul}" stroke="${indigo}" stroke-width="4"/><circle cx="530" cy="420" r="18" fill="#B9CBFA" stroke="${indigo}" stroke-width="4"/><circle cx="512" cy="470" r="6" fill="${indigo}"/></g>
  <g class="pieza">${simbolo(500, 320, 58, naranja)}</g>
  ${farol(390)}${farol(610)}
  <g class="pieza"><rect x="420" y="546" width="160" height="14" rx="7" fill="${rosa}"/></g>
  ${maceta(68)}${maceta(932)}
  <g class="pieza"><rect x="898" y="300" width="34" height="8" fill="${indigo}"/><circle cx="950" cy="304" r="34" fill="${indigo}"/>${simbolo(950, 304, 44, limon)}</g>
  <g class="pieza">${banderines}</g>
  <g class="visitante">${apoyo(182, 570, 34)}<g class="rueda">${juguete('pelota-rolo', 182, 572, 76, 76)}</g></g>
</svg>`

const repisa = (y) => `<rect x="590" y="${y}" width="370" height="11" rx="5" fill="#E57FA0"/>`
const interior = `<svg class="interior" viewBox="0 0 1000 590" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Interior ilustrado de la tienda Marometa: casita para meterse, mesa redonda y repisas rosas con juguetes">
  <rect width="1000" height="590" fill="${leche}"/><rect y="470" width="1000" height="120" fill="${madera}"/><path d="M0 510h1000M0 550h1000" stroke="#D9A870" stroke-width="2"/>
  <path d="M110 478V250l140-120 140 120v228z" fill="${naranja}"/><path d="M152 478V270l98-84 98 84v208z" fill="#FF8A5C"/><rect x="152" y="438" width="196" height="40" fill="${limon}"/>${exhibir('oso-siesta', 212, 440, 100, 120)}${exhibir('nube-siesta', 300, 440, 90, 90)}
  <path d="M450 0v52M530 0v52" stroke="${indigo}" stroke-width="4"/>${nube(490, 160, 118, turquesa, false)}
  <path d="M448 160v70M495 160v102M545 160v62" stroke="${indigo}" stroke-width="3"/><g fill="${limon}"><circle cx="448" cy="246" r="18"/><circle cx="495" cy="278" r="18"/><circle cx="545" cy="238" r="18"/></g>
  <ellipse cx="470" cy="532" rx="190" ry="36" fill="${turquesa}"/><rect x="455" y="392" width="30" height="130" fill="#D9A870"/><ellipse cx="470" cy="396" rx="118" ry="22" fill="${turquesa}"/>
  ${exhibir('arcos-para-armar', 420, 396, 96, 66)}${exhibir('torre-pila', 525, 396, 76, 92)}${exhibir('camion-mudanza', 382, 540, 118, 84)}${exhibir('carro-bolillo', 560, 544, 104, 80)}
  <rect x="582" y="92" width="386" height="386" rx="10" fill="${rosa}"/>${logoEn(665, 32, 220, naranja, indigo)}
  ${repisa(205)}${exhibir('faro-despierto', 650, 205, 90, 98)}${exhibir('lampara-hongo', 775, 205, 96, 92)}${exhibir('torre-pila', 898, 205, 86, 94)}
  ${repisa(336)}${exhibir('robot-tamal', 650, 336, 90, 106)}${exhibir('nube-siesta', 775, 336, 108, 90)}${exhibir('arcos-para-armar', 898, 336, 108, 80)}
  ${repisa(466)}${exhibir('xilofono-ocho', 665, 466, 130, 82)}${exhibir('boliche-seis-caidas', 790, 466, 108, 96)}${exhibir('carro-bolillo', 902, 466, 100, 82)}
  ${exhibir('pelota-rolo', 80, 548, 80, 80)}
</svg>`

const mapa = `<svg viewBox="0 0 500 320" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mapa ilustrado e inventado: caminos de colores, piezas de la marca y Rolo marcando la tienda">
  <rect width="500" height="320" fill="#F6D9B4"/>
  <g fill="none" stroke="${leche}" stroke-width="30" stroke-linecap="round"><path d="M-20 90C90 60 170 150 270 120S430 40 520 80"/><path d="M-20 250C110 220 200 270 300 230S440 190 520 230"/><path d="M130-20C110 90 190 190 150 340"/><path d="M360-20C390 80 310 200 370 340"/></g>
  <circle cx="68" cy="175" r="40" fill="${turquesa}"/>${nube(68, 190, 30, leche, false)}
  ${casa(250, 205, 34)}${arco(440, 165, 34)}${nube(230, 70, 34, turquesa, false)}
  <path d="M440 260l22 26-22 34-22-34z" fill="${limon}"/><path d="M440 260v60l22-34z" fill="${turquesa}"/>
  <path d="M55 260a26 26 0 0 1 52 0v24h-16v-24a10 10 0 0 0-20 0v24H55z" fill="${azul}"/>
  <g class="marcador"><ellipse cx="300" cy="182" rx="28" ry="7" fill="${indigo}" opacity=".2"/>${bola(300, 150, 30)}</g>
</svg>`

export function iniciarVisita() {
  const s = document.querySelector('#visitanos')
  s.innerHTML = `<h2>Pasa. Se vale tocar.</h2>
    <div class="escaparate">${interior}${fachada}<button type="button" class="boton boton--chico" id="puerta">Entrar</button></div>
    <div class="visita__datos">
      <div class="tarjeton"><address><strong>${DIRECCION[0]}</strong>${DIRECCION.slice(1).join('<br>')}</address><p class="nota">${AVISO_DIRECCION}</p></div>
      <div class="tarjeton mapa">${mapa}</div>
    </div>`
  const f = s.querySelector('.fachada'), boton = s.querySelector('#puerta')
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches
  let dentro = false
  const entrar = (v) => {
    dentro = v
    boton.textContent = v ? 'Ver fachada' : 'Entrar'
    f.style.pointerEvents = v ? 'none' : ''
    f.setAttribute('aria-hidden', String(v))
    gsap.to(f, { opacity: v ? 0 : 1, duration: calma ? 0 : 0.6, delay: calma || !v ? 0 : 0.5 })
  }
  boton.addEventListener('click', () => entrar(!dentro))
  // en pantallas angostas se acerca a la puerta y las vitrinas
  const angosto = matchMedia('(max-width: 760px)')
  const encuadrar = () => s.querySelectorAll('.escaparate > svg').forEach((v) => v.setAttribute('viewBox', angosto.matches ? '110 0 780 590' : '0 0 1000 590'))
  angosto.addEventListener('change', encuadrar); encuadrar()
  if (calma) return
  gsap.set(f.querySelectorAll('.hoja--i'), { svgOrigin: '440 460' })
  gsap.set(f.querySelectorAll('.hoja--d'), { svgOrigin: '560 460' })
  gsap.set(f.querySelector('.rueda'), { svgOrigin: '182 534' })
  gsap.timeline({ scrollTrigger: { trigger: s.querySelector('.escaparate'), start: 'top 65%', once: true } })
    .from(f.querySelectorAll('.pieza'), { y: -640, duration: 0.75, ease: 'back.out(0.6)', stagger: 0.05 })
    .from(f.querySelector('.visitante'), { x: -320, duration: 0.9, ease: 'power3.out' }, '>-0.2')
    .from(f.querySelector('.rueda'), { rotation: -720, duration: 0.9, ease: 'power3.out' }, '<')
    .to(f.querySelector('.visitante'), { x: 190, duration: 0.75, ease: 'power3.inOut' })
    .to(f.querySelector('.rueda'), { rotation: 360, duration: 0.75, ease: 'power3.inOut' }, '<')
    .to(f.querySelectorAll('.hoja'), { scaleX: 0.1, duration: 0.75, ease: 'power3.out' })
  gsap.from(s.querySelector('.marcador'), { y: -220, duration: 0.75, ease: 'back.out(1.2)', scrollTrigger: { trigger: s.querySelector('.mapa'), start: 'top 80%', once: true } })
}
