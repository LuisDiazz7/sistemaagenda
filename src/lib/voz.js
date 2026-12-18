const NUMEROS = {
  un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8,
  nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16,
  diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintiuna: 21,
  veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, treinta: 30,
  media: 6, // "media docena"
  docena: 12,
}

export function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’`´]/g, '')
    .replace(/(\d)[.,](?=\d{3}(?!\d))/g, '$1') // "$2.000" → 2000
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function escapar(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Cada palabra acepta plural (s / es). Frases más largas primero.
const compilar = (productos) => productos.flatMap((p) =>
  p.voz.map((frase) => {
    const palabras = normalizar(frase).split(' ')
    const patron = palabras.map((w) => (/^\d+$/.test(w) ? w : `${escapar(w)}(?:e?s)?`)).join('\\s+')
    return { id: p.id, largo: frase.length, regex: new RegExp(`(?<![a-z0-9])${patron}(?![a-z0-9])`, 'g') }
  }),
).sort((a, b) => b.largo - a.largo)

const compiladas = new WeakMap()
function frasesDe(productos) {
  if (!compiladas.has(productos)) compiladas.set(productos, compilar(productos))
  return compiladas.get(productos)
}

function numeroEn(trozo) {
  const tokens = trozo.split(' ').filter(Boolean)
  let encontrado = null
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    let n = /^\d+$/.test(t) ? Number(t) : NUMEROS[t]
    if (t === 'media' && tokens[i + 1]?.startsWith('docena')) { n = 6; i++ }
    if (n != null && n > 0 && n < 100) encontrado = n
  }
  return encontrado
}

/**
 * Convierte una frase dictada en productos y cantidades, buscando solo en `productos`.
 * "dos empanadas de queso, una bebida y tres frunas" →
 *   [{ id: 'empanada-queso', cantidad: 2 }, { id: 'bebida-lata', cantidad: 1 }, { id: 'fruna', cantidad: 3 }]
 */
export function interpretarVoz(texto, productos) {
  const original = normalizar(texto)
  let trabajo = original
  const encontrados = []

  for (const f of frasesDe(productos)) {
    f.regex.lastIndex = 0
    let m
    while ((m = f.regex.exec(trabajo)) !== null) {
      encontrados.push({ id: f.id, inicio: m.index, fin: m.index + m[0].length })
      // tapar lo encontrado para que frases más cortas no lo vuelvan a tomar
      trabajo = trabajo.slice(0, m.index) + ' '.repeat(m[0].length) + trabajo.slice(m.index + m[0].length)
    }
  }

  encontrados.sort((a, b) => a.inicio - b.inicio)

  const resultado = []
  let finAnterior = 0
  for (const e of encontrados) {
    const cantidad = numeroEn(original.slice(finAnterior, e.inicio)) ?? 1
    finAnterior = e.fin
    const previo = resultado.find((r) => r.id === e.id)
    if (previo) previo.cantidad += cantidad
    else resultado.push({ id: e.id, cantidad })
  }
  return resultado
}
