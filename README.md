# Marometa · sitio de demostración (Brilla Studio)

Juguetería ficticia. Vite, Three.js, GSAP, Lenis y Rapier. Una sola página.

    npm install
    npm run dev       # http://localhost:5173  (los 12 juguetes: /prueba.html)
    npm run build     # deja el sitio en dist/
    npm run preview

## Editar
- `src/catalogo.js`: productos, precios, líneas, regalos, dirección y avisos.
- `src/sistema.css`: colores, tipografía, espacios, botones y movimiento.

## Piezas
- `src/portada.js`: la "e" sola (sin 3D). `src/3d/pelicula.js`: director del scroll.
- `src/3d/tunel.js`, `cadena.js` (precalculada y reversible), `voltereta.js` (única física y aterrizaje).
- `src/3d/juguetes.js`: los 12 modelos. `src/tienda.js`, `src/visitanos.js`.

## Juguetes de la fachada
    python -X utf8 tools/sprites.py   # con el servidor en 5317: deja public/sprites/

## Regenerar fotos y logo desde los PDF
    python -X utf8 tools/extraer.py "<book.pdf>" "<catalogo.pdf>"
    node tools/vectorizar.mjs

## Pruebas (Playwright con Chrome; con el servidor en el puerto 5317)
    npx vite --port 5317
    python -X utf8 tools/juego.py <carpeta> 1280 800
    python -X utf8 tools/recorrido.py <carpeta> 1280 800 0,3.5,12.6
    python -X utf8 tools/sitio.py <carpeta>

## Decisiones
- Colores de línea según el book (p. 26); Brilla usa cuarto índigo. Invitados (solo en el catálogo), naranja.
- El logo está trazado de la página 9 del book (el PDF no trae vectores). Cambiar si aparece el SVG original.
- Fotos recortadas del catálogo: ~900 px (~1800 px las seis portadas de línea).

## Rendimiento (no romper)
- La tienda, la fachada, el 3D y Lenis se arman con el primer gesto o a los 12 s (`src/main.js`). No cargarlos antes.
- El CSS va dentro del HTML (`vite.config.js`); solo fuentes latinas.
- El `h1` se pinta desde el primer cuadro: no ocultarlo en la entrada.
- `.tienda` y `.pie` usan `content-visibility:auto`.
