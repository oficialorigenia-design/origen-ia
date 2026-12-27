import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

// Pantallas tomadas del lienzo de diseño de Origen IA, tal como se diseñaron.
// Los enlaces del lienzo (Pantalla.dc.html) se llevan a las rutas de la plataforma.
const RUTAS = {
  'Inicio.dc.html': '/',
  'Ciudad.dc.html': '/ciudad',
  'NuevoPredio.dc.html': '/lote',
}

export default function Lienzo({ html, envoltura }) {
  const ref = useRef(null)
  const navegar = useNavigate()
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    const el = ref.current
    const clic = (e) => {
      const a = e.target.closest('a[href]')
      const b = e.target.closest('button')
      if (b && b.disabled) return
      if (!a) return
      const href = a.getAttribute('href')
      if (/^https?:/.test(href)) return
      e.preventDefault()
      const ruta = RUTAS[href]
      if (ruta) navegar(ruta)
      else {
        setAviso('Próximamente: esta parte del diseño todavía no está construida.')
        setTimeout(() => setAviso(null), 2600)
      }
    }
    el.addEventListener('click', clic)
    return () => el.removeEventListener('click', clic)
  }, [navegar])

  return (
    <>
      <div ref={ref} style={envoltura} dangerouslySetInnerHTML={{ __html: html }} />
      {aviso && <div role="status" className="aviso-flotante">{aviso}</div>}
    </>
  )
}
