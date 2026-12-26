import './sistema.css'
import { EN_3D, porId, lineaDe, foto } from './catalogo.js'
import { crearVisor } from './3d/visor.js'

for (const id of EN_3D) {
  const p = porId[id], l = lineaDe(p)
  const fila = document.createElement('article')
  fila.className = 'prueba__fila'
  fila.innerHTML = `<h2>${p.nombre}</h2><div class="prueba__par">
    <img src="${foto(id)}" alt="${p.nombre} en el catálogo" width="520" height="443">
    <div class="prueba__3d" style="background:${id === 'nube-siesta' || id === 'faro-despierto' || id === 'lampara-hongo' ? '#1C1F66' : l.color}"><canvas aria-label="${p.nombre} en 3D, usa las flechas para girar"></canvas></div></div>`
  document.querySelector('#lista').append(fila)
  crearVisor(fila.querySelector('canvas'), id)
}
