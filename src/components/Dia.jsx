import { useEffect, useState } from 'react'
import { fechaLarga, hora, hoy, pesos, sumarDias } from '../lib/formato.js'
import { eliminarVenta, ventasDelDia } from '../lib/ventas.js'

export default function Dia({ fecha, setFecha, version, onCambio }) {
  const [estado, setEstado] = useState({ cargando: true, ventas: [], error: false })

  useEffect(() => {
    let vigente = true
    setEstado((e) => ({ ...e, cargando: true, error: false }))
    ventasDelDia(fecha)
      .then((ventas) => vigente && setEstado({ cargando: false, ventas, error: false }))
      .catch(() => vigente && setEstado({ cargando: false, ventas: [], error: true }))
    return () => {
      vigente = false
    }
  }, [fecha, version])

  const { ventas, cargando, error } = estado
  const total = ventas.reduce((s, v) => s + v.total, 0)
  const transferencia = ventas.reduce((s, v) => s + (v.metodo_pago === 'transferencia' ? v.total : 0), 0)

  const porProducto = {}
  for (const v of ventas)
    for (const i of v.items) {
      const p = (porProducto[i.nombre] ??= { nombre: i.nombre, cantidad: 0, monto: 0 })
      p.cantidad += i.cantidad
      p.monto += i.subtotal
    }
  const productos = Object.values(porProducto).sort((a, b) => b.monto - a.monto)

  async function borrar(venta) {
    if (!window.confirm(`¿Borrar la venta de ${pesos(venta.total)} de las ${hora(venta.created_at)}?`)) return
    try {
      await eliminarVenta(venta.id)
      onCambio()
    } catch {
      window.alert('No se pudo borrar la venta. Revisa tu conexión.')
    }
  }

  const esHoy = fecha === hoy()

  return (
    <div className="dia">
      <div className="selector-fecha">
        <button className="redondo" onClick={() => setFecha(sumarDias(fecha, -1))} aria-label="Día anterior">
          ‹
        </button>
        <div className="selector-fecha-centro">
          <strong>{esHoy ? 'Hoy' : fechaLarga(fecha)}</strong>
          {esHoy && <span className="suave">{fechaLarga(fecha)}</span>}
        </div>
        <button
          className="redondo"
          onClick={() => setFecha(sumarDias(fecha, 1))}
          disabled={esHoy}
          aria-label="Día siguiente"
        >
          ›
        </button>
      </div>

      <section className="tarjeta total-grande">
        <span>Vendido en el día</span>
        <strong>{cargando ? '…' : pesos(total)}</strong>
        <span className="suave">{cargando ? '' : `${ventas.length} ventas`}</span>
        {!cargando && ventas.length > 0 && (
          <div className="metodos">
            <span>
              💵 Efectivo <strong>{pesos(total - transferencia)}</strong>
            </span>
            <span>
              📱 Transferencia <strong>{pesos(transferencia)}</strong>
            </span>
          </div>
        )}
      </section>

      {error && <p className="error">No se pudieron cargar las ventas. Revisa tu conexión.</p>}

      {!cargando && !error && ventas.length === 0 && (
        <p className="vacio suave">No hay ventas registradas este día.</p>
      )}

      {productos.length > 0 && (
        <section className="tarjeta">
          <h2>Por producto</h2>
          <table className="tabla">
            <thead>
              <tr>
                <th>Producto</th>
                <th className="num">Cant.</th>
                <th className="num">Monto</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.nombre}>
                  <td>{p.nombre}</td>
                  <td className="num">{p.cantidad}</td>
                  <td className="num">{pesos(p.monto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {ventas.length > 0 && (
        <section className="tarjeta">
          <h2>Ventas del día</h2>
          <ul className="lista-ventas">
            {ventas.map((v) => (
              <li key={v.id}>
                <div className="venta-hora">{hora(v.created_at)}</div>
                <div className="venta-detalle">
                  {v.items.map((i) => `${i.cantidad} × ${i.nombre}`).join(', ')}
                  <div className="venta-metodo">
                    {v.metodo_pago === 'transferencia' ? '📱 Transferencia' : '💵 Efectivo'}
                  </div>
                </div>
                <div className="venta-total">{pesos(v.total)}</div>
                <button className="boton-borrar" onClick={() => borrar(v)} aria-label="Borrar venta">
                  🗑
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
