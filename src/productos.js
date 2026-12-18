// Listas de productos y precios. Para cambiar un precio o agregar un producto, edita aquí.
// Cada usuario ve una sola lista (ver CATALOGOS, al final).
// `voz`: frases que se reconocen al dictar (sin tildes, en minúscula; el plural se acepta solo).
// Si dos productos comparten palabras, gana la frase más larga.

// "fruna de piña", "bebida piña", "piña"… → todas las formas de nombrar una variante.
const variantes = (nombres, prefijos, sufijos = []) =>
  nombres.flatMap((n) => [...prefijos.map((p) => `${p} ${n}`), ...sufijos.map((s) => `${n} ${s}`), n])

const SABORES_FRUNA = ['frucola', 'fru cola', 'orange', 'pina', 'frutal']
const MARCAS_LATA = ['coca cola', 'cocacola', 'coca', 'sprite', 'esprite', 'fanta']

const PRODUCTOS_FERIA = [
  {
    id: 'empanada-mechada',
    nombre: 'Empanada mechada',
    precio: 2000,
    emoji: '🥟',
    voz: ['empanada mechada', 'empanada de mechada', 'empanada de carne mechada', 'mechada'],
  },
  {
    id: 'empanada-queso',
    nombre: 'Empanada de queso',
    precio: 1700,
    emoji: '🧀',
    voz: ['empanada de queso', 'empanada queso', 'queso'],
  },
  {
    id: 'empanada-choclo-queso',
    nombre: 'Empanada choclo queso',
    precio: 1800,
    emoji: '🌽',
    voz: [
      'empanada de choclo con queso',
      'empanada de choclo queso',
      'empanada choclo con queso',
      'empanada choclo queso',
      'empanada de choclo',
      'choclo con queso',
      'choclo queso',
      'choclo',
    ],
  },
  {
    id: 'sopaipilla',
    nombre: 'Sopaipilla',
    precio: 400, // precio de 1 unidad
    promo: { cantidad: 3, precio: 1000 }, // 3 por $1.000, dentro de una misma venta
    emoji: '🫓',
    voz: ['sopaipilla'],
  },
  {
    id: 'bebida-lata',
    nombre: 'Bebida en lata',
    precio: 1000,
    emoji: '🥤',
    detalle: 'Coca-Cola, Sprite, Fanta',
    voz: [
      'bebida en lata',
      'bebida',
      'lata',
      ...variantes(MARCAS_LATA, ['bebida', 'bebida de', 'lata de'], ['en lata']),
    ],
  },
  {
    id: 'score',
    nombre: 'Score',
    precio: 1200,
    emoji: '⚡',
    voz: ['score', 'scor', 'escore', 'escor', 'energetica'],
  },
  {
    id: 'fruna',
    nombre: 'Fruna',
    precio: 700,
    emoji: '🧃',
    detalle: 'Bebida: Frucola, Orange, Piña, Frutal',
    voz: [
      'bebida fruna',
      'bebida de fruna',
      'fruna',
      ...variantes(SABORES_FRUNA, ['bebida fruna de', 'bebida fruna', 'fruna de', 'fruna', 'bebida de', 'bebida']),
    ],
  },
  {
    id: 'paneton-donofrio',
    nombre: "Panetón D'Onofrio",
    precio: 9000,
    emoji: '🎄',
    voz: ['paneton de donofrio', 'paneton donofrio', 'donofrio', 'd onofrio', 'onofrio'],
  },
  {
    id: 'paneton-sayon',
    nombre: 'Panetón Sayón',
    precio: 6000,
    emoji: '🎁',
    voz: ['paneton de sayon', 'paneton sayon', 'sayon', 'saillon', 'sallon', 'zayon'],
  },
  // "chocolate" a secas no se reconoce a propósito: hay dos con distinto precio.
  {
    id: 'chocolate-sol-cuzco',
    nombre: 'Chocolate Sol de Cuzco',
    precio: 1300,
    emoji: '🍫',
    voz: variantes(
      ['sol de cuzco', 'sol del cuzco', 'sol de cusco', 'sol del cusco', 'sol cuzco', 'sol cusco', 'cuzco', 'cusco'],
      ['chocolate', 'chocolate de', 'chocolate del'],
    ),
  },
  {
    id: 'chocolate-espanola',
    nombre: 'Chocolate Española',
    precio: 1800,
    emoji: '🍫',
    voz: variantes(['espanola', 'espanol'], ['chocolate', 'chocolate la', 'chocolate de la', 'la']),
  },
  {
    id: 'leche',
    nombre: 'Leche',
    precio: 1800,
    emoji: '🥛',
    voz: ['leche'],
  },
]

// Productos con dos tamaños: se reconocen por tamaño ("papas grandes") o por precio ("papas de dos mil").
const PAPAS = ['papa frita', 'papa']
const SALCHIPAPAS = ['salchipapa', 'salchi papa', 'salchicha papa', 'salchicha con papa']
const porTamano = (nombres, tamano, precios) => [
  ...nombres.flatMap((n) => [
    `${n} ${tamano}`,
    ...precios.flatMap((p) => [`${n} ${p}`, `${n} de ${p}`, `${n} de a ${p}`, `${n} ${tamano} de ${p}`]),
  ]),
  ...precios.map((p) => `de ${p}`), // "dos papas de mil y una de dos mil"
]

const PRODUCTOS_PAPAS = [
  {
    id: 'papas-chicas',
    nombre: 'Papas fritas chicas',
    precio: 1000,
    emoji: '🍟',
    // si no dice el tamaño, se asume la chica
    voz: [...PAPAS, ...porTamano(PAPAS, 'chica', ['mil', '1000', 'luca', 'una luca'])],
  },
  {
    id: 'papas-grandes',
    nombre: 'Papas fritas grandes',
    precio: 2000,
    emoji: '🍟',
    voz: porTamano(PAPAS, 'grande', ['dos mil', '2 mil', '2000', 'dos luca', '2 luca']),
  },
  {
    id: 'salchipapa-chica',
    nombre: 'Salchipapa chica',
    precio: 1500,
    emoji: '🌭',
    voz: [
      ...SALCHIPAPAS,
      ...porTamano(SALCHIPAPAS, 'chica', ['mil quinientos', 'mil 500', '1500', 'luca y media', 'luca quinientos']),
    ],
  },
  {
    id: 'salchipapa-grande',
    nombre: 'Salchipapa grande',
    precio: 2500,
    emoji: '🌭',
    voz: porTamano(SALCHIPAPAS, 'grande', [
      'dos mil quinientos',
      '2 mil quinientos',
      '2 mil 500',
      '2500',
      'dos luca y media',
      'dos luca quinientos',
    ]),
  },
]

// Qué lista ve cada usuario: se guarda en Supabase, en app_metadata.catalogo del usuario
// (solo se puede cambiar desde el panel o por SQL). Sin valor, ve la lista 'feria'.
export const CATALOGOS = {
  feria: { productos: PRODUCTOS_FERIA, ejemplo: 'dos empanadas de queso, una bebida y tres frunas' },
  papas: { productos: PRODUCTOS_PAPAS, ejemplo: 'dos papas fritas de mil y una salchipapa grande' },
}

export const catalogoDe = (usuario) => CATALOGOS[usuario?.app_metadata?.catalogo] ?? CATALOGOS.feria

/**
 * Precio de `cantidad` unidades de un producto en UNA venta.
 * Con promo (ej. sopaipillas 3 × $1.000): 4 sopaipillas = $1.000 + $400 = $1.400.
 * Ventas distintas no se juntan: 3 clientes que compran 1 cada uno pagan $400 cada uno.
 */
export function precioDe(producto, cantidad) {
  const { promo } = producto
  if (!promo) return producto.precio * cantidad
  const packs = Math.floor(cantidad / promo.cantidad)
  const sueltas = cantidad % promo.cantidad
  return packs * promo.precio + sueltas * producto.precio
}
