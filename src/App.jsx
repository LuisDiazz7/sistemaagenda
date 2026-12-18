import { useCallback, useEffect, useState } from 'react'
import { configurado, supabase } from './lib/supabase.js'
import { hoy } from './lib/formato.js'
import { sincronizarPendientes, ventasPendientes } from './lib/ventas.js'
import Login from './components/Login.jsx'
import Vender from './components/Vender.jsx'
import Dia from './components/Dia.jsx'
import Resumen from './components/Resumen.jsx'

export default function App() {
  const [sesion, setSesion] = useState(undefined)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSesion(data.session))
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => setSesion(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (!configurado) return <SinConfiguracion />
  if (sesion === undefined) return <div className="cargando pantalla-centro">Cargando…</div>
  if (!sesion) return <Login />
  return <Principal key={sesion.user.id} usuario={sesion.user} />
}

const PESTANAS = [
  { id: 'vender', texto: 'Vender', icono: '🛒' },
  { id: 'dia', texto: 'Día', icono: '📅' },
  { id: 'resumen', texto: 'Resumen', icono: '📊' },
]

function Principal({ usuario }) {
  const [pestana, setPestana] = useState('vender')
  const [fechaDia, setFechaDia] = useState(hoy())
  const [version, setVersion] = useState(0) // sube cada vez que cambian las ventas
  const [pendientes, setPendientes] = useState(() => ventasPendientes(usuario).length)

  const sincronizar = useCallback(async () => {
    if (ventasPendientes(usuario).length === 0) return
    const quedan = await sincronizarPendientes(usuario)
    setPendientes(quedan)
    setVersion((v) => v + 1)
  }, [usuario])

  useEffect(() => {
    sincronizar()
    window.addEventListener('online', sincronizar)
    return () => window.removeEventListener('online', sincronizar)
  }, [sincronizar])

  const ventaCambiada = () => {
    setPendientes(ventasPendientes(usuario).length)
    setVersion((v) => v + 1)
  }

  const verDia = (fecha) => {
    setFechaDia(fecha)
    setPestana('dia')
  }

  return (
    <div className="app">
      <header className="barra">
        <div className="marca">
          <span aria-hidden="true">🎄</span> Ventas Feria
        </div>
        <button className="boton-texto" onClick={() => supabase.auth.signOut()}>
          Salir
        </button>
      </header>

      {pendientes > 0 && (
        <div className="aviso aviso-pendiente">
          <span>
            {pendientes === 1 ? '1 venta guardada' : `${pendientes} ventas guardadas`} sin internet. Se subirán
            solas.
          </span>
          <button className="boton-texto" onClick={sincronizar}>
            Reintentar
          </button>
        </div>
      )}

      <main className="contenido">
        {pestana === 'vender' && <Vender usuario={usuario} version={version} onVenta={ventaCambiada} />}
        {pestana === 'dia' && (
          <Dia fecha={fechaDia} setFecha={setFechaDia} version={version} onCambio={ventaCambiada} />
        )}
        {pestana === 'resumen' && <Resumen version={version} onVerDia={verDia} />}
      </main>

      <nav className="pestanas" aria-label="Secciones">
        {PESTANAS.map((p) => (
          <button
            key={p.id}
            className={'pestana' + (pestana === p.id ? ' activa' : '')}
            aria-current={pestana === p.id ? 'page' : undefined}
            onClick={() => {
              if (p.id === 'dia' && pestana !== 'dia') setFechaDia(hoy())
              setPestana(p.id)
            }}
          >
            <span className="pestana-icono" aria-hidden="true">
              {p.icono}
            </span>
            {p.texto}
          </button>
        ))}
      </nav>
    </div>
  )
}

function SinConfiguracion() {
  return (
    <div className="pantalla-centro">
      <div className="tarjeta login">
        <h1>Falta conectar Supabase</h1>
        <p>
          Crea un archivo <code>.env</code> en la carpeta del proyecto con:
        </p>
        <pre>
          VITE_SUPABASE_URL=https://tu-proyecto.supabase.co{'\n'}VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_…
        </pre>
        <p>y vuelve a iniciar la web.</p>
      </div>
    </div>
  )
}
