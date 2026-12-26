// Sonido sintetizado. Apagado por defecto.
let ctx, activo = false, ultimo = 0

export function alternarSonido() {
  activo = !activo
  if (activo) { ctx ||= new AudioContext(); ctx.resume(); tono(523) }
  return activo
}
export function tono(f, dur = 0.5, vol = 0.12, tipo = 'sine') {
  if (!activo) return
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime
  o.type = tipo; o.frequency.value = f
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur)
}
export function golpe(fuerza = 1) {
  if (!activo || performance.now() - ultimo < 60) return
  ultimo = performance.now()
  tono(150 + Math.random() * 90, 0.12, Math.min(0.2, 0.05 * fuerza), 'triangle')
}
