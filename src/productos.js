// Lista de productos y precios. Para cambiar un precio o agregar un producto, edita aquí.
// `voz`: frases que se reconocen al dictar (sin tildes, en minúscula; el plural se acepta solo).
// Si dos productos comparten palabras, gana la frase más larga.

// "fruna de piña", "bebida piña", "piña"… → todas las formas de nombrar una variante.
const variantes = (nombres, prefijos, sufijos = []) =>
  nombres.flatMap((n) => [...prefijos.map((p) => `${p} ${n}`), ...sufijos.map((s) => `${n} ${s}`), n])

const SABORES_FRUNA = ['frucola', 'fru cola', 'orange', 'pina', 'frutal']
const MARCAS_LATA = ['coca cola', 'cocacola', 'coca', 'sprite', 'esprite', 'fanta']

export const PRODUCTOS = [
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
]

export const PRODUCTO_POR_ID = Object.fromEntries(PRODUCTOS.map((p) => [p.id, p]))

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
