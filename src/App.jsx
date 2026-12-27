import { useEffect, useState } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import { supabase } from './supabase'
import Lienzo from './Lienzo'
import inicioHtml from './lienzo/inicio.html?raw'
import ciudadHtml from './lienzo/ciudad.html?raw'
import navNuevoHtml from './lienzo/nav-nuevo.html?raw'
import FichaLote from './ficha/FichaLote'

function Marca() {
  return (
    <Link to="/" className="marca">
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#0F1720" />
        <circle cx="16" cy="16" r="7" fill="none" stroke="#2448C8" strokeWidth="3" />
        <circle cx="16" cy="16" r="2" fill="#0E9F6E" />
      </svg>
      <span>Origen IA</span>
    </Link>
  )
}

function Barra() {
  return (
    <header className="barra">
      <Marca />
      <span className="etiqueta">Piloto · uso interno</span>
    </header>
  )
}

const MODULOS = [
  { id: 'nuevo', titulo: 'Nuevo predio en estudio', texto: 'Busca un lote en el mapa y arma su hoja de vida normativa.', to: '/ciudad', activo: true },
  { id: 'portafolio', titulo: 'Portafolio', texto: 'Predios en estudio, por etapa y responsable.', activo: false },
  { id: 'busqueda', titulo: 'Búsqueda proactiva', texto: 'Lotes de la ciudad que cumplen tus condiciones.', activo: false },
  { id: 'arka', titulo: 'ARKA', texto: 'Pregunta sobre la norma y tus predios.', activo: false, ia: true },
]

function saludo() {
  // Hora de Bogotá, sin importar dónde se abra la página
  const h = Number(new Intl.DateTimeFormat('es-CO', { hour: 'numeric', hour12: false, timeZone: 'America/Bogota' }).format(new Date()))
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'
}

function Inicio() {
  return (
    <main className="pagina">
      <h1>{saludo()}, Catherine</h1>
      <p className="sub">¿Qué quieres revisar hoy?</p>
      <div className="modulos">
        {MODULOS.map((m) =>
          m.activo ? (
            <Link key={m.id} to={m.to} className="modulo">
              <h2>{m.titulo}</h2>
              <p>{m.texto}</p>
              <span className="ir">Empezar →</span>
            </Link>
          ) : (
            <div key={m.id} className={'modulo inactivo' + (m.ia ? ' ia' : '')}>
              <h2>{m.titulo}</h2>
              <p>{m.texto}</p>
              <span className="pronto">Próximamente</span>
            </div>
          )
        )}
      </div>
    </main>
  )
}

function Ciudad() {
  const [ciudades, setCiudades] = useState(null)
  const [error, setError] = useState(null)
  const navegar = useNavigate()

  useEffect(() => {
    supabase.from('ciudades').select('*').order('orden').then(({ data, error }) => {
      if (error) setError('No se pudo leer la lista de ciudades de la base de datos.')
      else setCiudades(data)
    })
  }, [])

  return (
    <main className="pagina">
      <p className="miga"><Link to="/">Inicio</Link> / Elegir ciudad</p>
      <h1>Elige la ciudad</h1>
      {error && <p className="aviso">{error}</p>}
      {!ciudades && !error && <p className="sub">Cargando…</p>}
      <div className="ciudades">
        {ciudades?.map((c) => (
          <button
            key={c.id}
            className={'ciudad' + (c.estado === 'activa' ? '' : ' inactivo')}
            disabled={c.estado !== 'activa'}
            onClick={() => navegar('/lote')}
          >
            <strong>{c.nombre}</strong>
            <span>{c.estado === 'activa' ? c.norma : 'Próximamente'}</span>
          </button>
        ))}
      </div>
    </main>
  )
}

function Lote() {
  return (
    <div className="lote">
      <div className="lote-barra">
        <Link to="/ciudad">← Ciudades</Link>
        <span>Bogotá · Nuevo predio en estudio</span>
        <span className="etiqueta">Mapa normativo · piloto v15</span>
      </div>
      <iframe src="/piloto/index.html" title="Mapa normativo de Bogotá" />
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Lienzo html={inicioHtml} />} />
      <Route path="/ciudad" element={<Lienzo html={ciudadHtml} />} />
      <Route path="/lote" element={<FichaLote NavLateral={<Lienzo html={navNuevoHtml} envoltura={{ flex: '0 0 72px', display: 'flex' }} />} />} />
      <Route path="*" element={<Lienzo html={inicioHtml} />} />
    </Routes>
  )
}
