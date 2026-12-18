import { useEffect, useState } from 'react'
import { catalogoDe, precioDe } from '../productos.js'
import { hoy, pesos } from '../lib/formato.js'
import { registrarVenta, totalDelDia } from '../lib/ventas.js'
import BotonVoz from './BotonVoz.jsx'

export default function Vender({ usuario, version, onVenta }) {
  const catalogo = catalogoDe(usuario)
  const [carrito, setCarrito] = useState({}) // { idProducto: cantidad }
  const [pagaCon, setPagaCon] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [preguntaPago, setPreguntaPago] = useState(false)
  const [mensaje, setMensaje] = useState(null)
  const [hoyTotal, setHoyTotal] = useState(null)

  useEffect(() => {
    totalDelDia(hoy())
      .then(setHoyTotal)
      .catch(() => setHoyTotal(null))
  }, [version])

  useEffect(() => {
    if (!mensaje) return
    const t = setTimeout(() => setMensaje(null), 4000)
    return () => clearTimeout(t)
  }, [mensaje])

  const cambiar = (id, delta) =>
    setCarrito((c) => {
      const n = Math.max(0, (c[id] ?? 0) + delta)
      const copia = { ...c }
      if (n === 0) delete copia[id]
      else copia[id] = n
      return copia
    })

  const agregarVarios = (lista) =>
    setCarrito((c) => {
      const copia = { ...c }
      for (const { id, cantidad } of lista) copia[id] = (copia[id] ?? 0) + cantidad
      return copia
    })

  const items = Object.entries(carrito).map(([id, cantidad]) => {
    const p = catalogo.productos.find((x) => x.id === id)
    return { id, nombre: p.nombre, precio: p.precio, cantidad, subtotal: precioDe(p, cantidad), promo: p.promo }
  })
  const total = items.reduce((s, i) => s + i.subtotal, 0)
  const pago = Number(pagaCon.replace(/\D/g, '')) || 0
  const vuelto = pago - total

  async function registrar(metodoPago) {
    if (!items.length) return
    setGuardando(true)
    try {
      const { pendiente } = await registrarVenta(
        items.map(({ promo: _promo, ...i }) => i),
        metodoPago,
        usuario,
      )
      setPreguntaPago(false)
      setCarrito({})
      setPagaCon('')
      setMensaje({
        tipo: pendiente ? 'pendiente' : 'ok',
        texto: pendiente
          ? `Venta de ${pesos(total)} (${metodoPago}) guardada en el teléfono (sin internet).`
          : `Venta de ${pesos(total)} en ${metodoPago} registrada.`,
      })
      onVenta()
    } catch {
      setMensaje({ tipo: 'error', texto: 'No se pudo registrar la venta. Inténtalo de nuevo.' })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="vender">
      <section className="hoy-cinta" aria-label="Ventas de hoy">
        <span>Hoy llevas</span>
        <strong>{hoyTotal ? pesos(hoyTotal.total) : '—'}</strong>
        {hoyTotal && <span className="suave">{hoyTotal.ventas} ventas</span>}
      </section>

      <BotonVoz catalogo={catalogo} onProductos={agregarVarios} />

      <section className="productos" aria-label="Productos">
        {catalogo.productos.map((p) => {
          const cant = carrito[p.id] ?? 0
          return (
            <button
              key={p.id}
              className={'producto' + (cant ? ' en-carrito' : '')}
              onClick={() => cambiar(p.id, 1)}
              aria-label={`Agregar ${p.nombre}, ${pesos(p.precio)}`}
            >
              {cant > 0 && <span className="producto-cant">{cant}</span>}
              <span className="producto-emoji" aria-hidden="true">
                {p.emoji}
              </span>
              <span className="producto-nombre">{p.nombre}</span>
              {p.detalle && <span className="producto-detalle">{p.detalle}</span>}
              <span className="producto-precio">
                {pesos(p.precio)}
                {p.promo && <span className="producto-promo"> · {p.promo.cantidad} × {pesos(p.promo.precio)}</span>}
              </span>
            </button>
          )
        })}
      </section>

      <section className="tarjeta carrito" id="venta-actual" aria-label="Venta actual">
        <h2>Venta actual</h2>
        {items.length === 0 ? (
          <p className="suave">Toca un producto o usa el micrófono para agregarlo.</p>
        ) : (
          <ul className="carrito-lista">
            {items.map((i) => (
              <li key={i.id}>
                <div className="carrito-nombre">
                  {i.nombre}
                  <span className="suave">
                    {' '}
                    · {pesos(i.precio)}
                    {i.promo && ` · ${i.promo.cantidad} × ${pesos(i.promo.precio)}`}
                  </span>
                </div>
                <div className="contador">
                  <button className="redondo" onClick={() => cambiar(i.id, -1)} aria-label={`Quitar un ${i.nombre}`}>
                    −
                  </button>
                  <span className="contador-num">{i.cantidad}</span>
                  <button className="redondo" onClick={() => cambiar(i.id, 1)} aria-label={`Agregar un ${i.nombre}`}>
                    +
                  </button>
                </div>
                <div className="carrito-sub">{pesos(i.subtotal)}</div>
              </li>
            ))}
          </ul>
        )}

        <div className="carrito-total">
          <span>Total</span>
          <strong>{pesos(total)}</strong>
        </div>

        {items.length > 0 && (
          <label className="campo campo-linea">
            <span>Paga con</span>
            <input
              inputMode="numeric"
              placeholder="$"
              value={pagaCon ? pesos(pago) : ''}
              onChange={(e) => setPagaCon(e.target.value)}
            />
            {pago > 0 && (
              <span className={'vuelto' + (vuelto < 0 ? ' falta' : '')}>
                {vuelto >= 0 ? `Vuelto ${pesos(vuelto)}` : `Faltan ${pesos(-vuelto)}`}
              </span>
            )}
          </label>
        )}

        <div className="carrito-acciones">
          <button className="boton boton-secundario" onClick={() => setCarrito({})} disabled={!items.length || guardando}>
            Limpiar
          </button>
          <button
            className="boton boton-principal boton-grande"
            onClick={() => setPreguntaPago(true)}
            disabled={!items.length || guardando}
          >
            {guardando ? 'Guardando…' : `Registrar venta ${total ? pesos(total) : ''}`}
          </button>
        </div>
      </section>

      {items.length > 0 && (
        <div className="barra-cobro">
          <a href="#venta-actual" className="barra-cobro-info">
            <span className="suave">
              {items.reduce((s, i) => s + i.cantidad, 0)} productos · ver
            </span>
            <strong>{pesos(total)}</strong>
          </a>
          <button className="boton boton-principal" onClick={() => setPreguntaPago(true)} disabled={guardando}>
            {guardando ? 'Guardando…' : 'Registrar'}
          </button>
        </div>
      )}

      {preguntaPago && items.length > 0 && (
        <div className="hoja-fondo" onClick={() => !guardando && setPreguntaPago(false)}>
          <div
            className="hoja"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-pago"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="titulo-pago">¿Cómo pagó?</h2>
            <p className="hoja-total">{pesos(total)}</p>
            {pago > 0 && vuelto >= 0 && <p className="vuelto">Vuelto {pesos(vuelto)}</p>}
            <div className="hoja-opciones">
              <button className="opcion-pago" onClick={() => registrar('efectivo')} disabled={guardando} autoFocus>
                <span aria-hidden="true">💵</span>
                Efectivo
              </button>
              <button className="opcion-pago" onClick={() => registrar('transferencia')} disabled={guardando}>
                <span aria-hidden="true">📱</span>
                Transferencia
              </button>
            </div>
            <button className="boton boton-secundario" onClick={() => setPreguntaPago(false)} disabled={guardando}>
              {guardando ? 'Guardando…' : 'Cancelar'}
            </button>
          </div>
        </div>
      )}

      {mensaje && (
        <div className={'toast toast-' + mensaje.tipo} role="status">
          {mensaje.texto}
        </div>
      )}
    </div>
  )
}
