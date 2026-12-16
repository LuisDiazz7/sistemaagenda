import { supabase } from './supabase.js'
import { hoy } from './formato.js'

const COLA = 'ventas-pendientes'

// Ventas que no se pudieron guardar por falta de internet: quedan en el teléfono
// y se suben solas cuando vuelve la conexión.
export function ventasPendientes() {
  try { return JSON.parse(localStorage.getItem(COLA)) ?? [] } catch { return [] }
}
function guardarPendientes(lista) {
  localStorage.setItem(COLA, JSON.stringify(lista))
}

function esErrorDeRed(error) {
  return !navigator.onLine || /fetch|network|load failed|timeout/i.test(error?.message ?? '')
}

async function subir(venta) {
  // upsert con id fijo: si se reintenta, no se duplica
  const { error } = await supabase.from('ventas').upsert(venta, { onConflict: 'id', ignoreDuplicates: true })
  if (error) throw error
}

/** Registra una venta. Devuelve { pendiente: true } si quedó guardada sin internet. */
export async function registrarVenta(items, metodoPago) {
  const venta = {
    id: crypto.randomUUID(),
    fecha: hoy(),
    created_at: new Date().toISOString(),
    items,
    total: items.reduce((s, i) => s + i.subtotal, 0),
    metodo_pago: metodoPago,
  }
  try {
    await subir(venta)
    return { pendiente: false, venta }
  } catch (error) {
    if (!esErrorDeRed(error)) throw error
    guardarPendientes([...ventasPendientes(), venta])
    return { pendiente: true, venta }
  }
}

/** Intenta subir las ventas pendientes. Devuelve cuántas quedan. */
export async function sincronizarPendientes() {
  const restantes = []
  for (const venta of ventasPendientes()) {
    try { await subir(venta) } catch { restantes.push(venta) }
  }
  guardarPendientes(restantes)
  return restantes.length
}

async function traerTodo(consulta) {
  const PAGINA = 1000
  const filas = []
  for (let desde = 0; ; desde += PAGINA) {
    const { data, error } = await consulta().range(desde, desde + PAGINA - 1)
    if (error) throw error
    filas.push(...data)
    if (data.length < PAGINA) return filas
  }
}

export function ventasDelDia(fecha) {
  return traerTodo(() =>
    supabase.from('ventas').select('id, created_at, items, total, metodo_pago').eq('fecha', fecha).order('created_at', { ascending: false }),
  )
}

export function resumenDiario() {
  return traerTodo(() => supabase.from('resumen_diario').select('fecha, ventas, total, efectivo, transferencia').order('fecha', { ascending: false }))
}

export function resumenProductos() {
  return traerTodo(() => supabase.from('resumen_productos').select('producto, cantidad, monto').order('monto', { ascending: false }))
}

export async function totalDelDia(fecha) {
  const { data, error } = await supabase.from('resumen_diario').select('total, ventas').eq('fecha', fecha).maybeSingle()
  if (error) throw error
  return { total: Number(data?.total ?? 0), ventas: data?.ventas ?? 0 }
}

export async function eliminarVenta(id) {
  const { error } = await supabase.from('ventas').delete().eq('id', id)
  if (error) throw error
}
