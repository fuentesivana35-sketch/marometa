// ÚNICO archivo para editar productos, precios, líneas, regalos y dirección.
// Textos, edades y precios: Catálogo 2027. Colores de línea: Book de marca (p. 26).
export const COLOR = {
  naranja: '#FF5A1F', rosa: '#F9A8C0', turquesa: '#17B3B1', limon: '#FFCB2E',
  azul: '#8DA9F2', madera: '#EBC08F', leche: '#FFF7EC', indigo: '#1C1F66',
}

export const LINEAS = [
  { id: 'rueda', nombre: 'Rueda', color: COLOR.naranja, texto: 'Todo lo que corre, vuela o se deja jalar.' },
  { id: 'arma', nombre: 'Arma', color: COLOR.rosa, texto: 'Bloques, torres y casas para construir y tirar.' },
  { id: 'brilla', nombre: 'Brilla', color: COLOR.turquesa, texto: 'Luces para dormir, leer y no tener miedo.' },
  { id: 'crea', nombre: 'Crea', color: COLOR.limon, texto: 'Arte, música e inventos con mucho ruido.' },
  { id: 'gira', nombre: 'Gira', color: COLOR.azul, texto: 'Juegos de mover el cuerpo y repetir.' },
  { id: 'invitados', nombre: 'Invitados', color: COLOR.naranja, texto: 'Peluches y juegos de mesa. Solo esta temporada.' },
]

const p = (id, linea, nombre, edad, precio, texto) => ({ id, linea, nombre, edad, precio, texto })
export const PRODUCTOS = [
  p('carro-bolillo', 'rueda', 'Carro Bolillo', 3, 289, 'Ruedas de madera que no rechinan. El conductor eres tú.'),
  p('camion-mudanza', 'rueda', 'Camión Mudanza', 3, 459, 'Trae cubos y una pelota. Se carga, se vuelca y otra vez.'),
  p('tren-tres-paradas', 'rueda', 'Tren Tres Paradas', 3, 549, 'Locomotora y dos vagones que se separan sin pelearse.'),
  p('avion-medio-vuelo', 'rueda', 'Avión Medio Vuelo', 3, 329, 'La hélice gira de verdad. El resto lo pone tu brazo.'),
  p('caracol-don-prisa', 'rueda', 'Caracol Don Prisa', 2, 349, 'Se jala con un cordón. Nunca llega tarde: nunca llega.'),
  p('robot-tamal', 'arma', 'Robot Tamal', 4, 649, 'Se arma en 10 minutos y se desarma en 3 segundos.'),
  p('arcos-para-armar', 'arma', 'Arcos para armar', 2, 389, 'Seis piezas que son puente, túnel o casa.'),
  p('torre-pila', 'arma', 'Torre Pila', 1, 269, 'Cuatro aros y una bola. Uno, dos, tres y se cae.'),
  p('cubos-revueltos', 'arma', 'Cubos Revueltos', 2, 319, 'Seis cubos con figuras en relieve para tocar.'),
  p('casa-casi', 'arma', 'Casa Casi', 4, 1290, 'Dos pisos con muebles. Casi cabe todo.'),
  p('lampara-hongo', 'brilla', 'Lámpara Hongo', 3, 429, 'Luz tibia que no espanta el sueño, solo a los monstruos.'),
  p('nube-siesta', 'brilla', 'Nube Siesta', 3, 479, 'Se apaga sola a los 30 minutos. Tú también.'),
  p('cohete-buenas-noches', 'brilla', 'Cohete Buenas Noches', 3, 399, 'Ventana y motor con luz. Despega directo a la cama.'),
  p('coneja-luna', 'brilla', 'Coneja Luna', 3, 359, 'Suavecita y recargable. Cabe bajo la cobija.'),
  p('faro-despierto', 'brilla', 'Faro Despierto', 3, 449, 'Para encontrar el baño a las tres de la mañana.'),
  p('camara-clic', 'crea', 'Cámara Clic', 3, 369, 'No toma fotos: hace que te fijes. El lente gira.'),
  p('xilofono-ocho', 'crea', 'Xilófono Ocho', 3, 339, 'Ocho notas, dos baquetas y un concierto diario.'),
  p('crayones-piedra', 'crea', 'Crayones Piedra', 2, 179, 'Diez piezas fáciles de agarrar. No ruedan bajo el sillón.'),
  p('tambor-vecino', 'crea', 'Tambor Vecino', 3, 299, 'Suena fuerte. Avísale a los de junto.'),
  p('ukulele-limon', 'crea', 'Ukulele Limón', 6, 599, 'Cuatro cuerdas de verdad y base para presumirlo.'),
  p('balero-terco', 'gira', 'Balero Terco', 5, 159, 'Uno más y ya. Bueno, otro más y ya.'),
  p('trompo-mareado', 'gira', 'Trompo Mareado', 5, 189, 'Baila hasta que se le olvida. Incluye cordón.'),
  p('yoyo-ida-y-vuelta', 'gira', 'Yoyo Ida y Vuelta', 6, 149, 'Siempre regresa. Casi siempre.'),
  p('boliche-seis-caidas', 'gira', 'Boliche Seis Caídas', 3, 499, 'Seis pinos y una bola. El pasillo pones tú.'),
  p('pelota-rolo', 'gira', 'Pelota Rolo', 2, 219, 'Bota, rueda y guiña. Es Rolo, el valiente.'),
  p('oso-siesta', 'invitados', 'Oso Siesta', 1, 459, 'Pancita suave y un ojo que ya se está durmiendo.'),
  p('nubo-de-peluche', 'invitados', 'Nubo de peluche', 1, 389, 'El soñador de la pandilla, versión abrazo.'),
  p('domino-giganton', 'invitados', 'Dominó Gigantón', 4, 349, 'Fichas grandes para manos chicas. También se forman y se tiran.'),
  p('memorama-volteado', 'invitados', 'Memorama Volteado', 3, 229, 'Voltea dos. Si no son pareja, échale la culpa al gato.'),
  p('gato-de-madera', 'invitados', 'Gato de Madera', 5, 279, 'Aros contra taches. Rápido, justo y con revancha.'),
]

// Juguetes modelados en 3D (orden de la página de prueba)
export const EN_3D = ['pelota-rolo', 'camion-mudanza', 'arcos-para-armar', 'torre-pila', 'lampara-hongo', 'nube-siesta',
  'faro-despierto', 'xilofono-ocho', 'boliche-seis-caidas', 'oso-siesta', 'carro-bolillo', 'robot-tamal']

export const REGALOS = [
  { id: 'hasta-200', nombre: 'Hasta $200', nota: 'Para la mochila o la piñata.', ids: ['yoyo-ida-y-vuelta', 'trompo-mareado', 'crayones-piedra'] },
  { id: 'hasta-400', nombre: 'Hasta $400', nota: 'El regalo que siempre queda bien.', ids: ['arcos-para-armar', 'coneja-luna', 'nubo-de-peluche'] },
  { id: 'lucirse', nombre: 'Para lucirse', nota: 'De los que se abren al final.', ids: ['robot-tamal', 'tren-tres-paradas', 'casa-casi'] },
]

// Fichas de la cadena: una por línea
export const CADENA = ['camion-mudanza', 'arcos-para-armar', 'lampara-hongo', 'xilofono-ocho', 'boliche-seis-caidas', 'oso-siesta']

export const DIRECCION = ['Marometa San Luis Potosí', 'Calle de la Voltereta 360, Col. Las Maromas', 'C.P. 00000, San Luis Potosí, S.L.P.']
export const AVISO_DIRECCION = 'Dirección ficticia. Todavía no nos busques.'
export const AVISO_PIE = 'Marca ficticia. Sitio de demostración por Brilla Studio'

export const porId = Object.fromEntries(PRODUCTOS.map((x) => [x.id, x]))
export const lineaDe = (x) => LINEAS.find((l) => l.id === x.linea)
export const pesos = (n) => '$' + n.toLocaleString('es-MX')
export const foto = (id, chica = true) => `./juguetes/${id}${chica ? '-s' : ''}.webp`
