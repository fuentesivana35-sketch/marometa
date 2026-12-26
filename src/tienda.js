// Tienda en línea: no depende del 3D.
import { LINEAS, PRODUCTOS, REGALOS, EN_3D, porId, lineaDe, pesos, foto, COLOR } from './catalogo.js'
import { eSVG } from './logo.js'

const $ = (s, r = document) => r.querySelector(s)
const filtros = { linea: '', edad: '', precio: '', orden: 'repisa' }
const carrito = new Map()

const RANGOS = { '200': [0, 200], '400': [200.01, 400], '401': [400.01, Infinity] }
const enRepisa = [...EN_3D.map((id) => porId[id]), ...PRODUCTOS.filter((p) => !EN_3D.includes(p.id))]

function lista() {
  const r = enRepisa.filter((p) =>
    (!filtros.linea || p.linea === filtros.linea) &&
    (!filtros.edad || p.edad <= +filtros.edad) &&
    (!filtros.precio || (p.precio >= RANGOS[filtros.precio][0] && p.precio <= RANGOS[filtros.precio][1])))
  if (filtros.orden === 'menor') r.sort((a, b) => a.precio - b.precio)
  if (filtros.orden === 'mayor') r.sort((a, b) => b.precio - a.precio)
  return r
}

const colorDe = (p) => (p.linea === 'brilla' ? COLOR.indigo : lineaDe(p).color)

function tarjeta(p) {
  return `<li class="tarjeta" data-id="${p.id}">
    <button type="button" class="tarjeta__foto" style="--c:${colorDe(p)}" data-ver="${p.id}" aria-label="Ver ficha de ${p.nombre}">
      <img src="${foto(p.id)}" alt="" width="520" height="443" loading="lazy" decoding="async"></button>
    <div class="tarjeta__titulo"><h3>${p.nombre}</h3><span class="precio">${pesos(p.precio)}</span></div>
    <p><strong>${p.edad}+</strong> ${p.texto}</p>
    <button type="button" class="boton boton--borde boton--chico" data-agregar="${p.id}" aria-label="Agregar ${p.nombre} al carrito">Agregar</button>
  </li>`
}

function pintarRejilla() {
  const r = lista()
  $('#rejilla').innerHTML = r.map(tarjeta).join('')
  $('#vacio').hidden = r.length > 0
  const l = LINEAS.find((x) => x.id === filtros.linea)
  $('#resumen').textContent = `${r.length} ${r.length === 1 ? 'juguete' : 'juguetes'}${l ? ` · ${l.nombre}: ${l.texto}` : ''}`
  document.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.linea === filtros.linea)))
}

export function verLinea(id) {
  Object.assign(filtros, { linea: id, edad: '', precio: '' })
  $('#f-edad').value = ''; $('#f-precio').value = ''
  pintarRejilla()
}

function abrirFicha(id) {
  const p = porId[id], l = lineaDe(p), d = $('#dlg-ficha')
  const parientes = PRODUCTOS.filter((x) => x.linea === p.linea && x.id !== id)
  d.innerHTML = `<button type="button" class="boton boton--chico dialogo__cerrar" data-cerrar>Cerrar</button>
  <div class="producto">
    <div>
      <div class="producto__vista" style="--c:${colorDe(p)}"><img src="${foto(id, false)}" alt="${p.nombre}"></div>
    </div>
    <div>
      <p class="nota">Línea ${l.nombre}</p>
      <h2>${p.nombre}</h2>
      <p><strong>Desde ${p.edad} ${p.edad === 1 ? 'año' : 'años'}.</strong> ${p.texto}</p>
      <span class="precio">${pesos(p.precio)}</span>
      <p>Pesos mexicanos con IVA incluido. Precio ficticio.</p>
      <button type="button" class="boton" data-agregar="${id}">Agregar al carrito</button>
    </div>
    <div class="parientes"><h3>Más de ${l.nombre}</h3><ul>${parientes.map((x) => `<li><button type="button" data-ver="${x.id}"><img src="${foto(x.id)}" alt="" loading="lazy">${x.nombre}<br><span class="precio">${pesos(x.precio)}</span></button></li>`).join('')}</ul></div>
  </div>`
  if (!d.open) d.showModal()
  d.scrollTop = 0
}

function cuenta() {
  let n = 0, total = 0
  for (const [id, c] of carrito) { n += c; total += c * porId[id].precio }
  $('#cuenta').textContent = n
  return { n, total }
}

function pintarCarrito(pagado = false) {
  const d = $('#dlg-carrito'), { n, total } = cuenta()
  let cuerpo
  if (pagado) cuerpo = `<h2>Era de mentiritas.</h2><p class="aviso">Pago simulado: no se cobró nada, no se pidió ningún dato y no se guardó nada. Los juguetes son ficticios.</p>`
  else if (!n) cuerpo = `<h2>Tu carrito</h2><p class="vacio">Aquí no hay nada. Qué raro se ve.</p>`
  else cuerpo = `<h2>Tu carrito</h2><ul>${[...carrito].map(([id, c]) => { const p = porId[id]; return `<li class="renglon"><img src="${foto(id)}" alt="">
      <div><strong>${p.nombre}</strong><br><span class="precio">${pesos(p.precio * c)}</span></div>
      <div class="cantidad"><button type="button" data-menos="${id}" aria-label="Quitar uno de ${p.nombre}">−</button><span aria-live="polite">${c}</span><button type="button" data-mas="${id}" aria-label="Sumar uno de ${p.nombre}">+</button></div></li>` }).join('')}</ul>
    <div class="total"><span>Total</span><span>${pesos(total)}</span></div>
    <p class="aviso">Esta tienda es una demostración: el pago es simulado y no pide datos personales.</p>
    <button type="button" class="boton" data-pagar>Simular pago</button>`
  d.innerHTML = `<button type="button" class="boton boton--chico dialogo__cerrar" data-cerrar>Cerrar</button><div class="carrito">${cuerpo}</div>`
}

function agregar(id, origen) {
  carrito.set(id, (carrito.get(id) || 0) + 1)
  cuenta()
  const img = new Image(); img.src = foto(id); img.alt = ''
  const caida = $('#caida')
  // dentro de un diálogo modal la animación vive en él para verse encima
  ;(origen.closest('dialog') || document.body).append(caida)
  caida.append(img)
  setTimeout(() => img.remove(), 1600)
  $('#anuncio').textContent = `${porId[id].nombre} cayó en tu carrito`
}

export function iniciarTienda() {
  const seccion = $('#tienda-linea')
  seccion.innerHTML = `
    <div class="tienda__cabeza"><h2>La tienda en línea</h2><p class="nota">pago de mentiritas, ganas de verdad</p></div>
    <div class="chips" role="group" aria-label="Línea">
      <button type="button" class="chip" data-linea="">Todas</button>
      ${LINEAS.map((l) => `<button type="button" class="chip" data-linea="${l.id}" style="--c:${l.color}">${l.nombre}</button>`).join('')}
    </div>
    <div class="filtros">
      <label>Edad<select id="f-edad"><option value="">Todas</option>${[1, 2, 3, 4, 5, 6].map((e) => `<option value="${e}">Para ${e} ${e === 1 ? 'año' : 'años'}</option>`).join('')}</select></label>
      <label>Precio<select id="f-precio"><option value="">Todos</option><option value="200">Hasta $200</option><option value="400">De $201 a $400</option><option value="401">Más de $400</option></select></label>
      <label>Orden<select id="f-orden"><option value="repisa">Como en la repisa</option><option value="menor">Precio: menor a mayor</option><option value="mayor">Precio: mayor a menor</option></select></label>
    </div>
    <p id="resumen" role="status"></p>
    <ul class="rejilla" id="rejilla"></ul>
    <p class="vacio" id="vacio" hidden>Aquí no hay nada. Qué raro se ve.</p>
    <p class="oculto" id="anuncio" aria-live="polite"></p>
    <div class="regalos"><h2>Para regalar sin fallar</h2><div class="regalos__grupos">
      ${REGALOS.map((g) => `<div><h3>${g.nombre}</h3><p>${g.nota}</p><div class="regalos__lista">${g.ids.map((id) => `<button type="button" class="regalo" data-ver="${id}"><img src="${foto(id)}" alt="" loading="lazy"><span>${porId[id].nombre}</span><span class="precio">${pesos(porId[id].precio)}</span></button>`).join('')}</div></div>`).join('')}
    </div></div>`
  pintarRejilla()

  seccion.addEventListener('change', (e) => {
    const k = e.target.id?.replace('f-', '')
    if (k in filtros) { filtros[k] = e.target.value; pintarRejilla() }
  })
  seccion.addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) { filtros.linea = c.dataset.linea; pintarRejilla() } })

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    const d = b.closest('dialog')
    if (b.dataset.ver) abrirFicha(b.dataset.ver)
    else if (b.dataset.agregar) agregar(b.dataset.agregar, b)
    else if (b.dataset.mas) { carrito.set(b.dataset.mas, carrito.get(b.dataset.mas) + 1); pintarCarrito() ; $(`[data-mas="${b.dataset.mas}"]`).focus() }
    else if (b.dataset.menos) {
      const n = carrito.get(b.dataset.menos) - 1
      n ? carrito.set(b.dataset.menos, n) : carrito.delete(b.dataset.menos)
      pintarCarrito(); ($(`[data-menos="${b.dataset.menos}"]`) || $('[data-cerrar]', $('#dlg-carrito'))).focus()
    } else if ('pagar' in b.dataset) { carrito.clear(); pintarCarrito(true) }
    else if ('cerrar' in b.dataset) d.close()
    else if (b.id === 'abrir-carrito') { pintarCarrito(); $('#dlg-carrito').showModal() }
  })
  for (const d of document.querySelectorAll('dialog')) {
    d.addEventListener('click', (e) => { if (e.target === d) d.close() })
  }
}
