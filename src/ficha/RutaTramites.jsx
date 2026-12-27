// Hoja de ruta de trámites (diseño avalado por Catherine el 14 de diciembre de 2026).
// Plazos del repositorio de trámites (SUIT, Decreto 1077 de 2015 y matriz de trámites). Los condicionantes llegan marcados desde la ficha del lote.
import { useMemo, useState } from 'react'

const U = 'https://www.gov.co/ficha-tramites-y-servicios/'
export const COND = [['bic', 'P', 'BIC en el lote'], ['col', 'P', 'Área de influencia de BIC'], ['alt', 'L', 'Superficie limitadora de altura'], ['mva', 'F', 'Reserva vial arterial'], ['eep', 'E', 'Suelo de protección'], ['arb', 'E', 'Árboles en el lote'], ['pas', 'E', 'Pasivos ambientales'], ['urb', 'B', 'Requiere urbanizar'], ['pp', 'S', 'Plan parcial']]
const N = { B: 'Base del proyecto', P: 'Estructura Integradora de Patrimonios', F: 'Estructura Funcional y del Cuidado', E: 'Estructura Ecológica Principal', S: 'Estructura Socioeconómica', L: 'Condiciones de localización' }
// id, condición, estructura, nombre, entidad, días, prórroga, oficial, fuente, ficha, predecesores, nota
const T = [
  ['G01', 0, 'B', 'Levantamiento topográfico', 'UAECD / IGAC / IDECA', 20, 0, 0, 'Matriz de trámites', '', [], ''],
  ['G40', 0, 'B', 'Incorporación del plano topográfico', 'UAECD', 15, 0, 1, 'SUIT', 'T46668', ['G01'], 'Se duplica si hay visita de campo. Va en paralelo a la licencia.'],
  ['G19', 0, 'B', 'Consulta de uso del suelo', 'SDP', 10, 0, 0, 'Matriz de trámites', '', ['G01'], ''],
  ['G44', 0, 'F', 'Disponibilidad de acueducto y alcantarillado', 'EAAB', 15, 0, 1, 'SUIT', 'T16736', ['G01'], 'Va en paralelo a la licencia de construcción.'],
  ['G13', 'bic', 'P', 'Anteproyecto de intervención en BIC', 'IDPC', 65, 0, 1, 'SUIT', 'T81961', ['G01'], 'Antes de la licencia: Decreto 1077 de 2015.'],
  ['G14', 'col', 'P', 'Concepto en área de influencia de BIC', 'IDPC', 65, 0, 0, 'Matriz de trámites', '', ['G01'], 'Falta confirmar el plazo oficial para colindantes.'],
  ['G49', 'alt', 'L', 'Concepto técnico de altura', 'Aerocivil', 30, 0, 1, 'SUIT', 'T2742', ['G01'], 'Mientras no se emita, la altura queda condicionada.'],
  ['G20', 'mva', 'F', 'Afectación de malla vial arterial', 'IDU / SDP', 60, 0, 0, 'Matriz de trámites', '', ['G19'], ''],
  ['G34', 'eep', 'E', 'Certificación de suelo de protección', 'SDA', 30, 0, 0, 'Matriz de trámites', '', ['G01'], ''],
  ['G37', 'arb', 'E', 'Permiso silvicultural', 'SDA', 90, 0, 1, 'SUIT', 'T32049', ['G01'], 'Cuenta desde el auto de inicio. Va en paralelo a la licencia.'],
  ['G08', 'pas', 'E', 'Concepto de pasivos ambientales', 'SDA', 200, 0, 0, 'Matriz de trámites', '', ['G01'], 'La matriz no lo encadena con la licencia. Falta definir si debe ir antes.'],
  ['N01', 'pp', 'S', 'Plan parcial: determinantes', 'SDP', 30, 0, 1, 'SUIT', 'T23712', ['G01'], ''],
  ['G31', 'pp', 'S', 'Plan parcial: viabilidad', 'SDP', 120, 0, 1, 'SUIT', 'T16567', ['N01'], ''],
  ['G31b', 'pp', 'S', 'Plan parcial: adopción', 'SDP', 90, 0, 1, 'SUIT', 'T16567', ['G31'], ''],
  ['G52', 'urb', 'B', 'Licencia de urbanismo', 'Curaduría urbana', 45, 22, 1, 'Decreto 1077 de 2015', '', ['G31b', 'G19', 'G20', 'G34', 'G44'], 'Prorrogable una vez hasta por la mitad del término.'],
  ['G53', 0, 'B', 'Licencia de construcción', 'Curaduría urbana', 45, 22, 1, 'Decreto 1077 de 2015', '', ['G52', 'G31b', 'G19', 'G13', 'G14', 'G49', 'G20', 'G34'], 'Prorrogable una vez hasta por la mitad del término.'],
]
const Z = { N01: [35, 0], G31: [30, 30], G31b: [30, 0] }
const ZN = { N01: '5 días para pedir conceptos, 15 de las entidades y 15 para responder.', G31: '30 días, prorrogables una vez por 30.', G31b: '15 de concertación ambiental, cuando se requiere, y 15 de adopción.' }

function calc(s, src) {
  const m = {}
  for (const t of T) {
    if (t[1] && !s.has(t[1])) continue
    let d = t[5], x = t[6], o = {}
    if (src === 'd1077' && Z[t[0]]) { [d, x] = Z[t[0]]; o = { f: 'Decreto 1077 de 2015', u: '', no: ZN[t[0]] } }
    const p = t[10].filter((i) => m[i]), a = Math.max(0, ...p.map((i) => m[i].b))
    m[t[0]] = { id: t[0], t, a, d, x, b: a + d, p, f: t[8], u: t[9], no: t[11], ...o }
  }
  const v = Object.values(m), e = Math.max(...v.map((i) => i.b))
  const w = (i) => { i.c = 1; i.p.filter((j) => m[j].b === i.a).forEach((j) => w(m[j])) }
  v.filter((i) => i.b === e).forEach(w)
  return { v, e, m }
}
const n1 = (x) => (Math.round(x * 10) / 10).toLocaleString('es-CO')

// Condicionantes que el lote ya trae, según las reglas que aplican y sus trámites
export function condicionesDelLote(d) {
  const tram = new Set((d.condicionantes?.estructuras || []).flatMap((e) => e.hallazgos).filter((h) => h.nivel !== 'Sin información').flatMap((h) => String(h.tramites || '').split(/,\s*/)).filter(Boolean))
  const L = d.lote?.predio360 || {}
  const s = new Set()
  if (tram.has('G12') || tram.has('G13') || d.patrimonio?.bicLote?.length) s.add('bic')
  if (tram.has('G14')) s.add('col')
  if (+L.NR_ES_ZONA_INFLUENCIA_AEROPUER === 1 || +L.NR_ES_INCLUENCIA_INDIRECTA_AID === 1) s.add('alt')
  if (tram.has('G20')) s.add('mva')
  if (tram.has('G34') || tram.has('G35')) s.add('eep')
  if (tram.has('G37')) s.add('arb')
  if (tram.has('G07') || tram.has('G08')) s.add('pas')
  if (tram.has('G31')) { s.add('pp'); s.add('urb') }
  if (tram.has('G52') || tram.has('G32')) s.add('urb')
  return s
}

export default function RutaTramites({ inicial }) {
  const [on, setOn] = useState(() => new Set(inicial))
  const [src, setSrc] = useState('suit')
  const [sel, setSel] = useState('G53')
  const R = useMemo(() => calc(on, src), [on, src])
  const M = Math.ceil(Math.max(...R.v.map((i) => i.b + i.x)) / 20), W = M * 20, pc = (x) => (x / W) * 100 + '%'
  const i = R.m[sel] || R.m.G53
  const alternar = (k) => { const s = new Set(on); if (s.has(k)) s.delete(k); else { s.add(k); if (k === 'pp') s.add('urb') } setOn(s) }
  const efecto = (k) => { const s = new Set(on); on.has(k) ? s.delete(k) : s.add(k); if (k === 'pp' && !on.has(k)) s.add('urb'); return (on.has(k) ? R.e - calc(s, src).e : calc(s, src).e - R.e) / 20 }

  return (
    <div className="ruta">
      <div className="tot" aria-live="polite"><b>{n1(R.e / 20)}</b><span>meses estimados solo en trámites ({R.e} días hábiles)</span></div>
      <div className="ch" role="group" aria-label="Condicionantes del lote">
        {COND.map(([k, c, l]) => { const q = efecto(k); return (
          <button key={k} aria-pressed={on.has(k)} style={{ '--c': `var(--${c})` }} onClick={() => alternar(k)}><i />{l}<small>{q > 0 ? '+' + n1(q) + (q === 1 ? ' mes' : ' meses') : 'no alarga'}</small></button>
        ) })}
      </div>
      {on.has('pp') && <div className="src">Plazo del plan parcial según <div><button aria-pressed={src === 'suit'} onClick={() => setSrc('suit')}>SUIT</button><button aria-pressed={src === 'd1077'} onClick={() => setSrc('d1077')}>Decreto 1077 de 2015</button></div></div>}
      <div className="g" style={{ '--n': M }}>
        <div className="r hd"><span>Trámite</span><span className="t">{Array.from({ length: M }, (_, k) => <span key={k}>{M <= 10 ? 'Mes ' + (k + 1) : k + 1}</span>)}</span></div>
        {R.v.map((x) => {
          const inn = x.d / W > 0.17 && x.t[7], end = x.b + x.x, left = end / W > 0.86
          const pos = inn ? { left: pc(x.a) } : left ? { right: pc(W - x.a) } : { left: pc(end) }
          return (
            <button key={x.id} className="r" aria-pressed={x.id === sel} style={{ '--c': `var(--${x.t[2]})` }} onClick={() => setSel(x.id)}>
              <span>{x.t[3]}<small>{x.t[4]}</small></span>
              <span className="t">
                {x.x > 0 && <span className="x" style={{ left: `calc(${pc(x.b)} - 14px)`, width: `calc(${pc(x.x)} + 14px)` }} />}
                <span className={'b' + (x.t[7] ? '' : ' est') + (x.c ? ' cr' : '')} style={{ left: pc(x.a), width: pc(x.d) }} />
                <span className={'d' + (inn ? ' in' : '')} style={pos}>{x.d} días</span>
              </span>
            </button>
          )
        })}
      </div>
      <div className="k"><span><i />Plazo oficial</span><span><i className="est" />Plazo estimado</span><span><i className="px" />Prórroga posible</span><span><i className="cr" />Ruta crítica: define el total</span></div>
      <section className="f">
        <div>
          <h3>{i.t[3]}</h3>
          <dl>
            <dt>Entidad</dt><dd>{i.t[4]}</dd>
            <dt>Plazo</dt><dd>{i.d} días hábiles, del mes {n1(i.a / 20)} al {n1(i.b / 20)}{i.x ? `; hasta ${i.x} más con prórroga` : ''}</dd>
            <dt>Fuente del plazo</dt><dd>{i.t[7] ? 'Oficial: ' : 'Estimado: '}{i.u ? <a href={U + i.u} target="_blank" rel="noopener noreferrer">{i.f} {i.u}</a> : i.f}</dd>
            <dt>Estructura</dt><dd>{N[i.t[2]]}</dd>
            <dt>Después de</dt><dd>{i.p.map((j) => R.m[j].t[3]).join(', ') || 'Es el primer trámite'}</dd>
            {i.no && <><dt>Nota</dt><dd>{i.no}</dd></>}
          </dl>
        </div>
        <div>
          <h3>Cómo leer esta ruta</h3>
          <ul>
            <li>Los condicionantes marcados llegan de la ficha del lote. Se pueden quitar o agregar para comparar.</li>
            <li>Un mes equivale a 20 días hábiles.</li>
            <li>Los plazos son el término de cada entidad. No incluyen requerimientos, suspensiones ni preparación de documentos.</li>
            <li>El orden de los trámites es una propuesta por validar.</li>
          </ul>
        </div>
      </section>
    </div>
  )
}
