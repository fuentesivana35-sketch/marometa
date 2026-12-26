export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a, b, t) => a + (b - a) * t
export const tramo = (v, a, b) => clamp((v - a) / (b - a))
export const lineal = (t) => t
export const suave = (t) => t * t * (3 - 2 * t)
export const salida = (t) => 1 - Math.pow(1 - t, 3)
export const entrada = (t) => t * t
export const bulto = (v, a, b) => Math.sin(Math.PI * tramo(v, a, b))
/** Fotogramas clave: [[u, valor, curvaDeLlegada], …] */
export function clave(u, pts) {
  if (u <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) {
    const [b, vb, c = lineal] = pts[i]
    if (u <= b) { const [a, va] = pts[i - 1]; return mix(va, vb, c((u - a) / (b - a || 1))) }
  }
  return pts.at(-1)[1]
}
/** Parábola de a hasta b con altura extra h */
export const salto = (t, a, b, h) => [mix(a[0], b[0], t), mix(a[1], b[1], t) + 4 * h * t * (1 - t), mix(a[2] || 0, b[2] || 0, t)]
