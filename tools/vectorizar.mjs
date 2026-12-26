// Traza las máscaras del logo a SVG y escribe src/logo.js
import potrace from 'potrace'
import { writeFileSync } from 'node:fs'
const trazar = (f) => new Promise((ok, ko) => potrace.trace(f, { turdSize: 40, optTolerance: 0.2 }, (e, svg) => e ? ko(e) : ok(svg.match(/ d="([^"]+)"/)[1])))
const letras = await trazar('tools/tmp/logo-letras.png')
const e = await trazar('tools/tmp/logo-e.png')

// Caja de un trazo (puntos absolutos de potrace: M, L, C)
const caja = (d) => {
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number)
  const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1)
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
}
const sub = (d) => d.split(/(?=M)/).map(s => s.trim()).filter(Boolean)
const todas = caja(letras + ' ' + e), cajaE = caja(e)
// El hueco de la "o" es el contraforma redondo entre la "r" y la segunda "m"
const huecos = sub(letras).map(caja).filter(c => {
  const w = c[2] - c[0], h = c[3] - c[1]
  return w > 60 && w < 300 && Math.abs(w - h) < w * 0.15
}).sort((a, b) => a[0] - b[0])
const o = huecos[1] || huecos[0]
const vb = [todas[0], todas[1], todas[2] - todas[0], todas[3] - todas[1]].map(Math.round)
const vbE = [cajaE[0], cajaE[1], cajaE[2] - cajaE[0], cajaE[3] - cajaE[1]].map(Math.round)
writeFileSync('src/logo.js', `// Generado por tools/vectorizar.mjs a partir del book (p. 9)
export const LETRAS = '${letras}'
export const E = '${e}'
export const CAJA = [${vb}]
export const CAJA_E = [${vbE}]
export const HUECO_O = [${[(o[0] + o[2]) / 2, (o[1] + o[3]) / 2, (o[2] - o[0]) / 2].map(Math.round)}]
export const logoSVG = (letras = 'currentColor', e = 'var(--color-e, currentColor)', extra = '') =>
  \`<svg viewBox="\${CAJA.join(' ')}" \${extra} role="img" aria-label="marometa"><path fill-rule="evenodd" fill="\${letras}" d="\${LETRAS}"/><path class="logo-e" fill-rule="evenodd" fill="\${e}" d="\${E}"/></svg>\`
export const eSVG = (color = 'currentColor', extra = 'aria-hidden="true"') =>
  \`<svg viewBox="\${CAJA_E.join(' ')}" \${extra}><path fill-rule="evenodd" fill="\${color}" d="\${E}"/></svg>\`
`)
const svg = (vbx, cuerpo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vbx}">${cuerpo}</svg>`
writeFileSync('public/marca/logo.svg', svg(vb.join(' '), `<path fill-rule="evenodd" fill="#FF5A1F" d="${letras}"/><path fill-rule="evenodd" fill="#1C1F66" d="${e}"/>`))
writeFileSync('public/marca/simbolo.svg', svg(vbE.join(' '), `<path fill-rule="evenodd" fill="#FF5A1F" d="${e}"/>`))
const [x, y, w, h] = vbE, lado = Math.max(w, h) * 1.45
writeFileSync('public/marca/favicon.svg', svg(`${x + w / 2 - lado / 2} ${y + h / 2 - lado / 2} ${lado} ${lado}`,
  `<rect x="${x + w / 2 - lado / 2}" y="${y + h / 2 - lado / 2}" width="${lado}" height="${lado}" rx="${lado * 0.22}" fill="#FFCB2E"/><path fill-rule="evenodd" fill="#FF5A1F" d="${e}"/>`))
console.log('huecos', huecos.length, 'caja', vb, 'o', o)
