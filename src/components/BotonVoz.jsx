import { useRef, useState } from 'react'
import { interpretarVoz } from '../lib/voz.js'
import { PRODUCTO_POR_ID } from '../productos.js'

const Reconocimiento = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)

export default function BotonVoz({ onProductos }) {
  const [escuchando, setEscuchando] = useState(false)
  const [texto, setTexto] = useState('')
  const [resultado, setResultado] = useState(null)
  const rec = useRef(null)

  if (!Reconocimiento) {
    return (
      <p className="voz-no-disponible suave">
        🎤 Este navegador no permite dictar. Usa Chrome (Android) o Safari (iPhone) para vender por voz.
      </p>
    )
  }

  function iniciar() {
    if (escuchando) {
      rec.current?.stop()
      return
    }
    const r = new Reconocimiento()
    r.lang = 'es-CL'
    r.interimResults = true
    r.continuous = false
    r.maxAlternatives = 1
    let final = ''

    r.onresult = (e) => {
      let parcial = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + ' '
        else parcial += e.results[i][0].transcript
      }
      setTexto((final + parcial).trim())
    }
    r.onerror = (e) => {
      setEscuchando(false)
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setResultado({ error: 'Debes permitir el uso del micrófono en el navegador.' })
      } else if (e.error === 'no-speech') {
        setResultado({ error: 'No escuché nada. Toca el micrófono e inténtalo de nuevo.' })
      } else if (e.error !== 'aborted') {
        setResultado({ error: 'No se pudo usar el micrófono.' })
      }
    }
    r.onend = () => {
      setEscuchando(false)
      const frase = final.trim()
      if (!frase) return
      const encontrados = interpretarVoz(frase)
      if (encontrados.length) onProductos(encontrados)
      setResultado({ encontrados })
    }

    setTexto('')
    setResultado(null)
    setEscuchando(true)
    rec.current = r
    r.start()
  }

  return (
    <section className="voz">
      <button
        className={'boton-voz' + (escuchando ? ' escuchando' : '')}
        onClick={iniciar}
        aria-pressed={escuchando}
      >
        <span className="voz-icono" aria-hidden="true">
          🎤
        </span>
        <span>{escuchando ? 'Escuchando… toca para terminar' : 'Decir lo vendido'}</span>
      </button>
      <p className="voz-ayuda suave">Ej: “dos empanadas de queso, una bebida y tres frunas”</p>

      {texto && <p className="voz-texto">“{texto}”</p>}
      {resultado?.error && <p className="error">{resultado.error}</p>}
      {resultado?.encontrados &&
        (resultado.encontrados.length ? (
          <p className="voz-ok">
            Agregado:{' '}
            {resultado.encontrados.map((e) => `${e.cantidad} × ${PRODUCTO_POR_ID[e.id].nombre}`).join(', ')}
          </p>
        ) : (
          <p className="error">No reconocí ningún producto. Inténtalo de nuevo o tócalo en la lista.</p>
        ))}
    </section>
  )
}
