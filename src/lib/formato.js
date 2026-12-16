const TZ = 'America/Santiago'

export const pesos = (n) => '$' + Math.round(Number(n) || 0).toLocaleString('es-CL')

/** Fecha de hoy en Chile, como "AAAA-MM-DD". */
export const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ })

export function sumarDias(fecha, n) {
  const d = new Date(fecha + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function fechaLarga(fecha) {
  const txt = new Date(fecha + 'T12:00:00Z').toLocaleDateString('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
  })
  return txt.charAt(0).toUpperCase() + txt.slice(1)
}

export function fechaCorta(fecha) {
  return new Date(fecha + 'T12:00:00Z').toLocaleDateString('es-CL', {
    weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
  })
}

export const hora = (ts) =>
  new Date(ts).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', timeZone: TZ })
