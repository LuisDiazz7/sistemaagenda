import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function Login() {
  const [email, setEmail] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function entrar(e) {
    e.preventDefault()
    setError('')
    setEnviando(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: clave })
    setEnviando(false)
    if (error) {
      setError(
        /invalid login/i.test(error.message)
          ? 'Correo o contraseña incorrectos.'
          : 'No se pudo entrar. Revisa tu conexión e inténtalo de nuevo.',
      )
    }
  }

  return (
    <div className="pantalla-centro fondo-login">
      <form className="tarjeta login" onSubmit={entrar}>
        <div className="login-logo" aria-hidden="true">
          🎄
        </div>
        <h1>Ventas Feria Navideña</h1>
        <p className="suave">Inicia sesión para anotar las ventas</p>

        <label className="campo">
          <span>Correo</span>
          <input
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="campo">
          <span>Contraseña</span>
          <input
            type="password"
            autoComplete="current-password"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            required
          />
        </label>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button className="boton boton-principal boton-grande" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
