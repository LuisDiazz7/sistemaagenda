import { useEffect, useState } from 'react'
import { fechaCorta, pesos } from '../lib/formato.js'
import { resumenDiario, resumenProductos } from '../lib/ventas.js'

export default function Resumen({ version, onVerDia }) {
  const [estado, setEstado] = useState({ cargando: true, dias: [], productos: [], error: false })

  useEffect(() => {
    let vigente = true
    Promise.all([resumenDiario(), resumenProductos()])
      .then(([dias, productos]) => vigente && setEstado({ cargando: false, dias, productos, error: false }))
      .catch(() => vigente && setEstado({ cargando: false, dias: [], productos: [], error: true }))
    return () => {
      vigente = false
    }
  }, [version])

  const { cargando, dias, productos, error } = estado
  const total = dias.reduce((s, d) => s + Number(d.total), 0)
  const nVentas = dias.reduce((s, d) => s + d.ventas, 0)
  const efectivo = dias.reduce((s, d) => s + Number(d.efectivo), 0)
  const transferencia = dias.reduce((s, d) => s + Number(d.transferencia), 0)
  const mejor = Math.max(1, ...dias.map((d) => Number(d.total)))

  return (
    <div className="resumen">
      <section className="tarjeta total-grande total-temporada">
        <span>Total de todos los días</span>
        <strong>{cargando ? '…' : pesos(total)}</strong>
        {!cargando && (
          <span className="suave">
            {dias.length} {dias.length === 1 ? 'día' : 'días'} · {nVentas} ventas
            {dias.length > 0 && ` · promedio ${pesos(total / dias.length)} por día`}
          </span>
        )}
        {!cargando && dias.length > 0 && (
          <div className="metodos">
            <span>
              💵 Efectivo <strong>{pesos(efectivo)}</strong>
            </span>
            <span>
              📱 Transferencia <strong>{pesos(transferencia)}</strong>
            </span>
          </div>
        )}
      </section>

      {error && <p className="error">No se pudo cargar el resumen. Revisa tu conexión.</p>}
      {!cargando && !error && dias.length === 0 && <p className="vacio suave">Todavía no hay ventas registradas.</p>}

      {dias.length > 0 && (
        <section className="tarjeta">
          <h2>Por día</h2>
          <ul className="lista-dias">
            {dias.map((d) => (
              <li key={d.fecha}>
                <button className="dia-fila" onClick={() => onVerDia(d.fecha)}>
                  <span className="dia-nombre">{fechaCorta(d.fecha)}</span>
                  <span className="dia-barra" aria-hidden="true">
                    <span style={{ width: `${(Number(d.total) / mejor) * 100}%` }} />
                  </span>
                  <span className="dia-total">{pesos(d.total)}</span>
                  <span className="suave dia-ventas">
                    💵 {pesos(d.efectivo)} · 📱 {pesos(d.transferencia)} · {d.ventas} ventas ›
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {productos.length > 0 && (
        <section className="tarjeta">
          <h2>Por producto (toda la temporada)</h2>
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
                <tr key={p.producto}>
                  <td>{p.producto}</td>
                  <td className="num">{p.cantidad}</td>
                  <td className="num">{pesos(p.monto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}
