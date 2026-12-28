import { defineConfig } from 'vite'
import { resolve } from 'node:path'

// El CSS va dentro del HTML (nada bloquea el primer dibujo) y la letra del título se pide de inmediato.
const cssEnLinea = () => ({
  name: 'css-en-linea',
  enforce: 'post',
  generateBundle(_, bundle) {
    const archivos = Object.values(bundle)
    const css = archivos.filter((a) => a.fileName.endsWith('.css'))
    const estilos = css.map((a) => a.source).join('').replaceAll('url(./', 'url(./assets/')
    const titulo = archivos.find((a) => /bagel-fat-one-latin-400-normal.*woff2$/.test(a.fileName))
    const precarga = `<link rel="preload" href="./${titulo.fileName}" as="font" type="font/woff2" crossorigin>`
    for (const html of archivos.filter((a) => a.fileName.endsWith('.html'))) {
      html.source = html.source
        .replace(/\s*<link rel="stylesheet"[^>]*>/g, '')
        .replace('</head>', () => `${precarga}\n<style>${estilos}</style>\n</head>`)
    }
    css.forEach((a) => delete bundle[a.fileName])
  },
})

export default defineConfig({
  base: './',
  plugins: [cssEnLinea()],
  build: {
    target: 'es2022',
    cssCodeSplit: false,
    chunkSizeWarningLimit: 4500,
    rollupOptions: { input: { main: resolve(import.meta.dirname, 'index.html'), prueba: resolve(import.meta.dirname, 'prueba.html') } },
  },
})
