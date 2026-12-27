// Pantalla 4d del lienzo: «Nuevo predio — ficha normativa del lote».
// El diseño sale del lienzo de Origen IA; los datos, de la consulta del piloto de mapas (v17) al tocar o buscar un lote.
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import IC from './iconos.json'

// ---------- utilidades ----------
const nf = (v, d = 0) => (v == null || isNaN(+v) ? '—' : (+v).toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d }))
const dinero = (v) => (v == null ? '—' : '$' + Math.round(v).toLocaleString('es-CO'))
const vacio = (v) => v == null || /^(no aplica|—|-|\s*)$/i.test(String(v).trim())
const limpio = (v) => (vacio(v) ? 'No aplica' : String(v).trim())
const titulo = (s) => String(s || '').toLowerCase().replace(/(^|\s|-)(\p{L})/gu, (m, a, b) => a + b.toUpperCase())
const sinUnidad = (dir) => String(dir || '').replace(/\s+(IN|AP|TO|BL|CA|LC|GJ|OF|PS|DP|ED|MZ|SO|UN)\s+.*$/i, '').trim()
const unidad = (dir, base) => String(dir || '').slice(base.length).trim() || '—'
const nivelAmenaza = (v) => { const t = String(v || ''); return /alta/i.test(t) ? 'Alta' : /media/i.test(t) ? 'Media' : /baja/i.test(t) ? 'Baja' : null }
const cortoAA = (s) => String(s || '').replace(/^Área de Actividad (de )?/i, '').replace(/\s*-\s*[A-Z]{2,}\s*-\s*/, ' · ')
const RANGO = { 'Sin afectación': 0, 'Sin información': 1, Condicionante: 2, Determinante: 3 }

function Ic({ k }) {
  return <span style={{ display: 'inline-flex' }} dangerouslySetInnerHTML={{ __html: IC[k] || '' }} />
}
const icNivel = (n) => ({ Condicionante: 'cond', Determinante: 'det', 'Sin información': 'sininfo', 'Sin afectación': 'sinaf' }[n] || 'sininfo')

// ---------- piezas del diseño ----------
const S = {
  tarjeta: { background: '#fff', border: '1.5px solid #D5DAE1', borderRadius: 12, boxShadow: '0 1px 2px rgba(15,23,32,.05)', minWidth: 0 },
  etiq: { fontSize: 11, fontWeight: 600, letterSpacing: '.06em', color: '#5B6573', margin: '4px 0 -2px' },
  gris: { fontSize: 11, color: '#5B6573' },
  icAzul: { flex: '0 0 36px', height: 36, borderRadius: 10, background: '#E8EDFB', color: '#2448C8', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  icGris: { flex: '0 0 36px', height: 36, borderRadius: 10, background: '#F3F4F6', color: '#3D4654', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  regla: { fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 500, padding: '2px 6px', borderRadius: 5, background: '#EEF0F3', color: '#3D4654' },
  tramite: { fontSize: 11, padding: '1px 6px', borderRadius: 5, border: '1px solid #E3E7ED', color: '#5B6573' },
  mono: { fontFamily: "'JetBrains Mono', monospace" },
  caja: { border: '1px solid #E3E7ED', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 8 },
}

function Pildora({ nivel, texto, icono }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 34, padding: '0 12px 0 8px', borderRadius: 8, background: '#F3F4F6', fontSize: 13, fontWeight: 600, color: '#0F1720', whiteSpace: 'nowrap' }}>
      <Ic k={icono || icNivel(nivel)} />{texto || nivel}
    </span>
  )
}

function Origen({ tipo = 'plano' }) {
  const t = { plano: ['Leído en un plano', '#E8EDFB', '#1A3699', 'origen_plano'], regla: ['Derivado de una regla', '#EEF0F3', '#3D4654', 'origen_regla'], cruce: ['Deducido cruzando fuentes', '#EEF0F3', '#3D4654', 'origen_cruce'] }[tipo]
  return (
    <span title={t[0]} aria-label={t[0]} style={{ flex: '0 0 22px', width: 22, height: 22, borderRadius: 6, background: t[1], color: t[2], display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <Ic k={t[3]} />
    </span>
  )
}

function Seccion({ n, id, titulo: t, pildora, children, detalle, abierto, alternar }) {
  return (
    <section id={id} aria-labelledby={'h-' + id} style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '22px 0', borderTop: '1px solid #E3E7ED', scrollMarginTop: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#0F1720', color: '#fff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</span>
        <h2 id={'h-' + id} style={{ margin: 0, flex: 1, fontSize: 17, fontWeight: 600 }}>{t}</h2>
        {pildora}
      </div>
      {children}
      {detalle && abierto && <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 4, borderTop: '1px dashed #D5DAE1' }}>{detalle}</div>}
      {detalle && (
        <button onClick={alternar} aria-expanded={abierto} style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 6, height: 32, padding: '0 12px', borderRadius: 8, border: '1px solid #BFD0F5', background: '#F5F7FE', color: '#1A3699', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
          {abierto ? 'Ocultar detalle' : 'Ver detalle'}<span style={{ display: 'inline-block', transform: `rotate(${abierto ? 180 : 0}deg)` }}>⌄</span>
        </button>
      )}
    </section>
  )
}

function Fila({ k, v, origen = 'plano' }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', padding: '8px 0', borderBottom: '1px solid #EEF0F3', fontSize: 13 }}>
      <span style={{ flex: '0 0 44%', color: '#5B6573' }}>{k}</span>
      <span style={{ flex: 1, fontWeight: 500 }}>{v}</span>
      {origen && <Origen tipo={origen} />}
    </div>
  )
}

function Caja({ t, nota, children }) {
  return (
    <section style={S.caja}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{t}</h3>
        {nota && <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#5B6573' }}>{nota}</span>}
      </div>
      {children}
    </section>
  )
}

function Mini({ k, v, sub }) {
  return (
    <div style={{ background: '#F6F7F9', borderRadius: 10, padding: '10px 12px' }}>
      <span style={{ display: 'block', fontSize: 11, color: '#5B6573' }}>{k}</span>
      <span style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.25 }}>{v}</span>
      {sub && <span style={{ display: 'block', fontSize: 11, color: '#5B6573', marginTop: 2 }}>{sub}</span>}
    </div>
  )
}

function Aviso({ children, color = '#FFF8E6' }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 12px', borderRadius: 10, background: color, fontSize: 12, lineHeight: 1.4 }}>
      <Ic k="aviso" /><span>{children}</span>
    </div>
  )
}

function Dato({ k, v, extra }) {
  return (
    <div style={{ ...S.tarjeta, padding: '10px 12px' }}>
      <span style={{ display: 'flex', justifyContent: 'space-between', gap: 6, fontSize: 11, color: '#5B6573' }}><span>{k}</span>{extra}</span>
      <span style={{ display: 'block', fontSize: 14, fontWeight: 600, marginTop: 3 }}>{v}</span>
    </div>
  )
}

const Grid = ({ n, gap = 10, children }) => <div style={{ display: 'grid', gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap }}>{children}</div>
const Etiqueta = ({ children }) => <div style={S.etiq}>{children}</div>

function Pendiente({ children }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', borderRadius: 10, background: '#F3F0FF', fontSize: 12, lineHeight: 1.4 }}>
      <Ic k="pend" /><span>{children}</span>
    </div>
  )
}

// ---------- secciones ----------
function Resumen({ d, L, predios, base }) {
  const n = predios.length
  const p1 = predios[0] || {}
  const conVivienda = Object.values(d.predios_p360 || {}).filter((p) => +p.GN_AREA_USO_RESIDENCIAL > 0).length
  const clase = Object.values(d.predios_p360 || {}).map((p) => p.GN_CLASE_PREDIO).find(Boolean)
  const av = d.avaluo_catastral || {}
  const tr = d.tratamiento?.[0], aa = d.area_actividad?.[0]
  const plan = d.plan_parcial?.length ? d.plan_parcial.map((x) => x.nombre).join(' · ') : limpio(L.NR_PLAN_PARCIAL_TIPO)
  const masN = n > 1 ? <a href="#s-pred" style={{ height: 26, padding: '0 8px', borderRadius: 6, border: '1px solid #BFD0F5', background: '#F5F7FE', fontSize: 11, fontWeight: 600, color: '#1A3699', display: 'flex', alignItems: 'center', textDecoration: 'none' }}>+{n - 1}</a> : null
  const idTarjeta = (icono, k, v, sub) => (
    <div style={{ ...S.tarjeta, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={S.icGris}><Ic k={icono} /></span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 11, color: '#5B6573' }}>{k}</span>
        <span style={{ display: 'block', ...S.mono, fontSize: 14, fontWeight: 600 }}>{v}</span>
        <span style={{ display: 'block', fontSize: 11, color: '#5B6573' }}>{sub}</span>
      </span>
      {masN}
    </div>
  )
  const cifra = (icono, k, v, u, sub, origen = 'plano') => (
    <div style={{ ...S.tarjeta, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <span style={S.icAzul}><Ic k={icono} /></span><Origen tipo={origen} />
      </span>
      <span style={{ fontSize: 12, color: '#5B6573' }}>{k}</span>
      <span style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.01em', overflowWrap: 'anywhere' }}>{v}{u && <span style={{ fontSize: 13, fontWeight: 500, color: '#5B6573' }}> {u}</span>}</span>
      <span style={S.gris}>{sub}</span>
    </div>
  )
  const norma = (icono, k, x) => (
    <div style={{ ...S.tarjeta, padding: 12, display: 'flex', gap: 10 }}>
      <span style={S.icAzul}><Ic k={icono} /></span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#5B6573' }}><span>{k}</span><Origen /></span>
        <span style={{ display: 'block', fontSize: 15, fontWeight: 600, lineHeight: 1.3, marginTop: 2 }}>{x ? x.nombre : 'Sin dato de la SDP'}</span>
        {x && x.pct != null && <>
          <span style={{ display: 'block', marginTop: 6, height: 5, borderRadius: 3, background: '#EEF0F3' }}><span style={{ display: 'block', height: 5, width: Math.min(100, x.pct) + '%', borderRadius: 3, background: '#2448C8' }} /></span>
          <span style={{ display: 'block', fontSize: 11, color: '#5B6573', marginTop: 3 }}>Cubre el {x.pct} % del lote</span>
        </>}
      </span>
    </div>
  )
  const punteada = (k, v) => (
    <div style={{ background: '#F6F7F9', border: '1px dashed #D5DAE1', borderRadius: 12, padding: 10, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#5B6573' }}><Ic k={vacio(v) || v === 'No' ? 'ic_punt1' : 'cond'} /><Origen tipo="plano" /></span>
      <span style={{ fontSize: 11, color: '#5B6573', lineHeight: 1.25 }}>{k}</span>
      <span style={{ fontSize: 13, fontWeight: 600 }}>{v}</span>
    </div>
  )
  const altura = L.NR_TRAT_URBAN_ALTURA_MAXIMA
  return (
    <Seccion n={1} id="s-res" titulo="Resumen">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Etiqueta>IDENTIFICACIÓN</Etiqueta>
        <Grid n={2}>
          {idTarjeta('ic_chip', 'CHIP', p1.PRECHIP || 'Sin dato', n ? `Predio 1 de ${n}` : 'Sin predios en Catastro')}
          {idTarjeta('ic_mat', 'Matrícula', p1.matricula || 'Sin dato', p1.matricula ? `ORIP ${p1.matricula.slice(0, 3)} · predio 1 de ${n}` : 'La SDP no la reporta')}
        </Grid>
        <Etiqueta>EL LOTE</Etiqueta>
        <Grid n={3}>
          {cifra('ic_area', 'Área del lote', nf(d.area_lote_m2), 'm²', 'Catastro')}
          {cifra('ic_pred', 'Predios en el lote', n || '—', '', [clase, conVivienda ? 'vivienda' : null].filter(Boolean).join(' · ') || 'Catastro')}
          {cifra('ic_aval', 'Avalúo catastral', av.total ? '$' + nf(av.total / 1e6) : 'Sin dato', av.total ? 'M' : '', `${(av.predios || []).length} predios · año ${av.anio || 'sin dato'}`)}
        </Grid>
        <Etiqueta>NORMA</Etiqueta>
        <Grid n={2}>
          {norma('ic_trat', 'Tratamiento', tr)}
          {norma('ic_aa', 'Área de actividad', aa && { ...aa, nombre: cortoAA(aa.nombre) })}
        </Grid>
        <Grid n={3}>
          {punteada('Actuación estratégica', limpio(L.NR_ACTUACION_ESTRATEGICA))}
          {punteada('Plan parcial', plan)}
          {punteada('Sector consolidado', L.NR_ES_SECTOR_CONSOLIDADO == null ? 'Sin dato' : +L.NR_ES_SECTOR_CONSOLIDADO === 1 ? 'Sí' : 'No')}
        </Grid>
        <div style={{ ...S.tarjeta, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={S.icAzul}><Ic k="ic_alt" /></span>
          <span style={{ flex: '0 0 auto' }}>
            <span style={{ display: 'block', fontSize: 12, color: '#5B6573' }}>Altura máxima POT</span>
            <span style={{ fontSize: 22, fontWeight: 700 }}>{vacio(altura) ? 'Sin dato' : altura} {!vacio(altura) && <span style={{ fontSize: 13, fontWeight: 500, color: '#5B6573' }}>pisos</span>}</span>
          </span>
          <span style={{ flex: 1, minWidth: 0, fontSize: 11, color: '#5B6573', textAlign: 'right' }}>
            {L.NR_AREA_ELEV_MAXIMA_ALTURA != null ? `Límite Aerocivil ${nf(L.NR_AREA_ELEV_MAXIMA_ALTURA)} m sobre el terreno · la comparación la hace el motor (R33)` : 'Sin límite Aerocivil en la capa'}
          </span>
          <Origen />
        </div>
      </div>
    </Seccion>
  )
}

const EST_IC = { 'Estructura Ecológica Principal': 'est_eep', 'Estructura Integradora de Patrimonios': 'est_pat', 'Estructura Funcional y del Cuidado': 'est_fun', 'Estructura Socioeconómica, Creativa y de Innovación': 'est_soc', 'Amenaza y riesgo': 'est_rie', 'Base (todo proyecto)': 'est_bas' }
const corto = (e) => e.replace(/^Estructura (?!Ecológica)/, '').replace(/^Integradora/, 'Integradora').replace(/^./, (c) => c.toUpperCase())

function Condicionantes({ d, abierto, alternar }) {
  const K = d.condicionantes || {}
  if (K.err || !K.estructuras) return <Seccion n={2} id="s-cond" titulo="Condicionantes por estructura" pildora={<Pildora nivel="Sin información" />}><Aviso>No se pudieron evaluar las reglas: {K.err || 'sin datos'}.</Aviso></Seccion>
  const reglas = [...new Set(K.estructuras.flatMap((e) => e.hallazgos.filter((h) => h.nivel !== 'Sin información').map((h) => h.regla)))]
  const pend = (K.pendiente_motor || []).map((t) => { const m = t.match(/^(\S+)\s*·\s*(.*)$/); return m ? [m[1], m[2]] : ['—', t] })
  const ordenadas = [...K.estructuras].sort((a, b) => RANGO[b.nivel] - RANGO[a.nivel])
  const detalle = <>
    {ordenadas.map((e) => (
      <section key={e.estructura} style={{ border: '1px solid #E3E7ED', borderRadius: 12, padding: '12px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ color: '#3D4654' }}><Ic k={EST_IC[e.estructura]} /></span>
          <h3 style={{ margin: 0, flex: 1, fontSize: 14, fontWeight: 600 }}>{corto(e.estructura)}</h3>
          <Pildora nivel={e.nivel} />
        </div>
        {e.hallazgos.length ? e.hallazgos.map((h, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, padding: '10px 0', borderTop: '1px solid #EEF0F3' }}>
            <Ic k={icNivel(h.nivel)} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ display: 'flex', gap: 8, alignItems: 'baseline', fontSize: 13, lineHeight: 1.4 }}><span style={S.regla}>{h.regla}</span><span>{h.texto}</span></span>
              {h.tramites && <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center' }}><span style={S.gris}>Trámites</span>{h.tramites.split(/,\s*/).map((t) => <span key={t} style={S.tramite}>{t}</span>)}</span>}
            </div>
          </div>
        )) : <p style={{ margin: '6px 0 0', fontSize: 12, color: '#5B6573' }}>Sin hallazgos en las fuentes consultadas.</p>}
      </section>
    ))}
    {(K.alertas || []).map((a, i) => <Aviso key={i}>Alerta · {a}</Aviso>)}
    <p style={{ margin: 0, fontSize: 11, color: '#5B6573' }}>{K.version_reglas}.</p>
  </>
  return (
    <Seccion n={2} id="s-cond" titulo="Condicionantes por estructura" pildora={<Pildora nivel={K.global} />} detalle={detalle} abierto={abierto} alternar={alternar}>
      <Grid n={2} gap={8}>
        {K.estructuras.map((e) => (
          <a key={e.estructura} href="#s-cond" onClick={(ev) => { ev.preventDefault(); if (!abierto) alternar() }} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, border: '1px solid #E3E7ED', borderRadius: 10, textDecoration: 'none', color: '#0F1720' }}>
            <span style={{ color: '#3D4654' }}><Ic k={EST_IC[e.estructura]} /></span>
            <span style={{ flex: 1, fontSize: 12, fontWeight: 500, lineHeight: 1.3 }}>{corto(e.estructura)}</span>
            <Ic k={icNivel(e.nivel)} />
          </a>
        ))}
      </Grid>
      {reglas.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}><span style={{ fontSize: 12, color: '#5B6573', marginRight: 2 }}>Reglas que aplican</span>{reglas.map((r) => <span key={r} style={S.regla}>{r}</span>)}</div>}
      {pend.length > 0 && (
        <div style={{ border: '1px solid #F1D9A6', background: '#FFFBF0', borderRadius: 12, padding: '10px 14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h3 style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>Pendiente del motor del 555</h3><span style={{ fontSize: 12, color: '#5B6573' }}>{pend.length}</span></div>
          <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: 0 }}>
            {pend.map(([r, t], i) => <li key={i} style={{ display: 'flex', gap: 8, padding: '6px 0', fontSize: 12, lineHeight: 1.4 }}><Ic k="pend" /><span><span style={S.regla}>{r}</span> {t}</span></li>)}
          </ul>
        </div>
      )}
    </Seccion>
  )
}

const capa = (d, re) => (d.norma || []).find((x) => re.test(x.capa))
const atributo = (c, re) => (c ? Object.entries(c.atributos || {}).find(([k]) => re.test(k))?.[1] : undefined)

function NormaAltura({ d, L, abierto, alternar }) {
  const upl = capa(d, /planeamiento local/i), ante = capa(d, /antejard/i), rango = capa(d, /rangos de edificabilidad/i)
  const uplTxt = upl ? `${atributo(upl, /^c[oó]digo/i) || ''} ${atributo(upl, /^nombre/i) || ''}`.trim() : titulo(L.GN_UNI_PLANEMIENTO_LOCAL) || 'Sin dato'
  const anteTxt = ante && !vacio(atributo(ante, /^dimensi/i)) ? nf(String(atributo(ante, /^dimensi/i)).replace(',', '.'), 1) + ' m' : 'Sin dato'
  const aerop = L.NR_ES_ZONA_INFLUENCIA_AEROPUER == null ? 'Sin dato' : +L.NR_ES_ZONA_INFLUENCIA_AEROPUER === 1 ? 'Sí · directa' : +L.NR_ES_INCLUENCIA_INDIRECTA_AID === 1 ? 'Sí · indirecta' : 'No · directa ni indirecta'
  const concepto = /^Sí/.test(aerop) ? 'Revisar: el lote está en zona de influencia' : aerop === 'Sin dato' ? 'Sin dato' : 'No aplica según la capa'
  const tr = d.tratamiento?.[0], aa = d.area_actividad?.[0]
  const usos = d.extra?.usos || []
  const icRaro = +L.FS_INDICE_CONSTRUCCION > 10
  const detalle = <>
    <Caja t="Norma aplicable" nota="Decreto 555 de 2021">
      <Fila k="Tratamiento" v={tr ? `${tr.nombre} · ${tr.pct} % del lote` : 'Sin dato'} />
      <Fila k="Subtratamiento" v={limpio(atributo(capa(d, /tratamiento/i), /subtratamiento/i))} />
      <Fila k="Área de actividad" v={aa ? `${cortoAA(aa.nombre)} · ${aa.pct} %` : 'Sin dato'} />
      {rango && <Fila k="Rango de edificabilidad" v={atributo(rango, /^rango/i) || 'Sin dato'} />}
      <Fila k="UPL" v={[uplTxt, atributo(upl, /^sector/i)].filter(Boolean).join(' · ')} />
      <Fila k="Sector normativo" v={titulo(L.UB_SECTOR_NORMATIVO) || 'Sin dato'} />
      <Fila k="Antejardín" v={anteTxt} />
      <Fila k="Frente a vía" v={limpio(L.NR_FRENTE_VIA_CLASIFICACION) + (vacio(L.NR_FRENTE_VIA_NOMBRE_VIA) ? '' : ' · ' + L.NR_FRENTE_VIA_NOMBRE_VIA)} />
      <Fila k="Actuación estratégica" v={limpio(L.NR_ACTUACION_ESTRATEGICA)} origen="regla" />
      <Fila k="Plan parcial" v={d.plan_parcial?.length ? d.plan_parcial.map((x) => x.nombre).join(' · ') : limpio(L.NR_PLAN_PARCIAL_TIPO)} origen="regla" />
      <Fila k="Sector consolidado" v={+L.NR_ES_SECTOR_CONSOLIDADO === 1 ? 'Sí' : 'No'} />
    </Caja>
    <Caja t="Altura" nota="R33 por confirmar en el motor">
      <Fila k="Altura máxima POT" v={vacio(L.NR_TRAT_URBAN_ALTURA_MAXIMA) ? 'Sin dato' : L.NR_TRAT_URBAN_ALTURA_MAXIMA + ' pisos'} />
      <Fila k="Altura máxima Aerocivil" v={L.NR_AREA_ELEV_MAXIMA_ALTURA != null ? nf(L.NR_AREA_ELEV_MAXIMA_ALTURA) + ' m sobre el terreno' : 'Sin dato'} />
      <Fila k="Zona de influencia del aeropuerto" v={aerop} />
      <Fila k="Concepto técnico de altura" v={concepto} origen="regla" />
    </Caja>
    <Caja t="Edificación actual" nota="Catastro vía SDP">
      <Grid n={3} gap={8}>
        <Mini k="Pisos" v={L.FS_NUMERO_PISOS ?? '—'} sub={L.FS_NUMERO_SOTANOS ? `${L.FS_NUMERO_SOTANOS} sótano${L.FS_NUMERO_SOTANOS > 1 ? 's' : ''}` : 'Sin sótanos'} />
        <Mini k="I.O. actual" v={nf(L.FS_INDICE_OCUPACION, 2)} />
        <Mini k="Uso actual" v={usos[0] ? usos[0].uso : 'Sin dato'} sub={usos[0] ? `${nf(usos[0].area)} m² construidos` : null} />
      </Grid>
      {icRaro && <Aviso>La fuente reporta un I.C. actual de {nf(L.FS_INDICE_CONSTRUCCION, 2)}. Parece un error de la capa: revisar antes de usarlo.</Aviso>}
    </Caja>
  </>
  return (
    <Seccion n={3} id="s-norma" titulo="Norma y altura" detalle={detalle} abierto={abierto} alternar={alternar}>
      <Grid n={4}>
        <Dato k="UPL" v={uplTxt} />
        <Dato k="Sector normativo" v={titulo(L.UB_SECTOR_NORMATIVO) || 'Sin dato'} />
        <Dato k="Antejardín" v={anteTxt} />
        <Dato k="Frente a vía" v={limpio(L.NR_FRENTE_VIA_CLASIFICACION)} extra={<Ic k="pend" />} />
      </Grid>
      <Grid n={2}>
        <Dato k="Zona de influencia del aeropuerto" v={aerop} />
        <Dato k="Concepto técnico de altura" v={concepto} />
      </Grid>
    </Seccion>
  )
}

const AMENAZAS = [['NR_AME_MOVIM_MASA_URBANO', 'Remoción en masa'], ['NR_AME_INUNDA_ENCHAR', 'Encharcamiento'], ['NR_AME_AVENIDA_TORRENCI_URB', 'Avenida torrencial'], ['NR_AME_INUNDA_DESBOR', 'Desbordamiento'], ['NR_AME_INUNDA_ROMPI_JARILL', 'Jarillón'], ['NR_AME_INCEN_FORES_URB', 'Incendio forestal'], ['NR_SUELO_PROTECC_RIESGO', 'Suelo de protección']]

function Entorno({ d, L, abierto, alternar }) {
  const amen = AMENAZAS.map(([f, n]) => {
    const niv = nivelAmenaza(L[f])
    if (f === 'NR_SUELO_PROTECC_RIESGO' && !vacio(L[f])) return { n: `${n} · ${L[f]}`, ic: 'det', r: 3 }
    return { n: niv ? `${n} · ${niv.toLowerCase()}` : n, ic: niv === 'Alta' ? 'det' : niv === 'Media' ? 'cond' : niv === 'Baja' ? 'sinaf' : 'amen_na', r: niv === 'Alta' ? 3 : niv === 'Media' ? 2 : 0 }
  })
  const peor = Math.max(...amen.map((a) => a.r))
  const pildora = <Pildora nivel={peor === 3 ? 'Determinante' : peor === 2 ? 'Condicionante' : 'Sin afectación'} />
  const filaAmen = <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{amen.map((a) => <Pildora key={a.n} texto={a.n} icono={a.ic} />)}</div>
  const c = d.afectaciones || {}, R = d.redes || {}, K = d.cota_rasante || {}, T = d.cota_terreno_prueba || {}
  const PA = d.patrimonio || {}, PQ = d.parques_eep || {}, G = d.gestion || {}, A = d.ambiente || {}
  const redes = (R.red || []).filter((r) => r.tramos > 0)
  const mayores = (R.red || []).filter((r) => /matriz|troncal/i.test(r.tipo))
  const tm = (d.equipamientos || []).find((x) => /transmilenio/i.test(x.TIPO_SERVICIO))
  const ruido = (j) => { const r = A.ruido?.[j]; if (r === undefined) return 'sin respuesta'; if (!r) return 'sin dato'; const t = (v) => (v >= 150 ? 'más de 80' : v); return r.min === r.max ? t(r.max) : `${r.min}–${t(r.max)}` }
  const barra = (m) => <span style={{ display: 'block', flex: 1, height: 6, borderRadius: 3, background: '#EEF0F3' }}><span style={{ display: 'block', height: 6, width: Math.max(4, 100 - Math.min(100, (m / (R.radio_m || 50)) * 100)) + '%', borderRadius: 3, background: '#2448C8' }} /></span>
  const detalle = <>
    <Caja t="Amenazas y suelo" nota="IDIGER · SDP">
      {filaAmen}
      <Grid n={4} gap={8}>
        <Mini k="Zona sísmica" v={c.sismo?.RESSIS || 'Sin dato'} />
        <Mini k="Ao · 475 años" v={c.sismo?.AO_475 != null ? nf(c.sismo.AO_475, 2) + ' g' : '—'} />
        <Mini k="Fa / Fv" v={c.sismo ? `${nf(c.sismo.FA_475, 2)} / ${nf(c.sismo.FV_475, 2)}` : '—'} />
        <Mini k="Geotecnia" v={c.geot?.GEOTECNIA || 'Sin dato'} />
      </Grid>
    </Caja>
    <Caja t={`Redes EAAB · radio ${R.radio_m || 50} m`} nota={(R.aps || []).map((a) => a.resolucion).find(Boolean) ? 'Resolución ' + (R.aps || []).map((a) => a.resolucion).find(Boolean) : 'EAAB'}>
      {R.err ? <Aviso>El Acueducto no respondió: {R.err}</Aviso> : <>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{(R.aps || []).map((a) => <Pildora key={a.servicio} texto={`${a.servicio} · ${a.estado === 'Dentro' ? 'dentro del área de prestación' : a.estado.toLowerCase()}`} icono={a.estado === 'Dentro' ? 'sinaf' : a.estado === 'Fuera' ? 'cond' : 'sininfo'} />)}</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr .5fr 2fr', gap: 8, fontSize: 11, color: '#5B6573', padding: '4px 0', borderBottom: '1px solid #EEF0F3' }}><span>Red</span><span>Tramos</span><span>Distancia al lote · 0 a {R.radio_m || 50} m</span></div>
        {redes.map((r) => (
          <div key={r.tipo} style={{ display: 'grid', gridTemplateColumns: '1.4fr .5fr 2fr', gap: 8, fontSize: 13, alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #EEF0F3' }}>
            <span style={{ fontWeight: 500 }}>{r.tipo}{r.cruzan ? ` · ${r.cruzan} cruzan el lote` : ''}</span><span>{r.tramos}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{barra(r.distancia_m ?? 0)}<span style={{ fontSize: 12, color: '#5B6573', whiteSpace: 'nowrap' }}>a {r.distancia_m ?? '—'} m · Ø {(r.diametros || []).join(', ') || '—'}</span></span>
          </div>
        ))}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr .5fr 2fr', gap: 8, fontSize: 13, padding: '6px 0' }}>
          <span style={{ fontWeight: 500 }}>Redes matrices y troncales</span><span>{mayores.reduce((s, r) => s + (r.tramos || 0), 0)}</span><span style={{ fontSize: 12, color: '#5B6573' }}>{mayores.some((r) => r.tramos) ? 'Hay redes mayores a ' + (R.radio_m || 50) + ' m' : `Ninguna a ${R.radio_m || 50} m`}</span>
        </div>
        {(R.red || []).some((r) => r.estado === 'Sin respuesta') && <Aviso>Algunas redes no respondieron: {(R.red || []).filter((r) => r.estado === 'Sin respuesta').map((r) => r.tipo).join(', ')}.</Aviso>}
      </>}
      <Grid n={2} gap={8}>
        <Mini k={`Cota rasante · ${K.pozos || 0} pozos`} v={K.err ? 'Sin respuesta' : K.promedio != null ? nf(K.promedio, 2) + ' m' : 'Sin pozos con cota'} sub={K.diferencia != null ? `Diferencia entre pozos ${nf(K.diferencia, 2)} m` : null} />
        <Mini k="Cota del terreno · prueba" v={T.err ? 'Sin respuesta' : T.promedio != null ? nf(T.promedio, 2) + ' m' : 'Sin dato'} sub={T.validos ? `${T.validos} puntos · modelo Catastro 2020` : null} />
      </Grid>
    </Caja>
    <Caja t="Patrimonio, parques y arbolado" nota="IDPC · DADEP · IDRD · JBB">
      <Fila k="BIC a 200 m" v={PA.err ? 'Sin respuesta' : PA.bic200?.length ? PA.bic200.slice(0, 4).map((b) => `${b.nombre} · ${String(b.nivel || '').replace(/^POT 555 - /, '').toLowerCase()} · ${String(b.categoria || '').toLowerCase()}`).join(' / ') + (PA.bic200.length > 4 ? ` y ${PA.bic200.length - 4} más` : '') : 'Ninguno'} origen="cruce" />
      <Fila k="BIC en el lote" v={PA.err ? 'Sin respuesta' : PA.bicLote?.length ? PA.bicLote.map((b) => b.nombre).join(' / ') : 'Ninguno'} />
      <Fila k="Parque en el lote" v={PQ.err ? 'Sin respuesta' : PQ.parques?.length ? PQ.parques.map((x) => `${x.nombre} · ${String(x.tipo).toLowerCase()}${x.pct != null ? ` · ${x.pct} % del lote` : ''}`).join(' / ') : 'Ninguno'} origen="cruce" />
      <Fila k="Parques colindantes" v={PQ.err ? 'Sin respuesta' : [...new Set((PQ.cercanos || []).filter((x) => x.distancia_m === 0).map((x) => titulo(x.nombre)))].join(' · ') || 'Ninguno'} origen="cruce" />
      <Fila k="Árboles" v={typeof G.arboles_en_lote === 'number' ? `${G.arboles_en_lote} en el lote · ${G.arboles_a_10m} a 10 m o menos` : 'Sin respuesta'} />
      <Fila k="Potencial arqueológico" v={G.potencial_arqueologico || 'Sin respuesta'} />
    </Caja>
    <Caja t="Movilidad, gestión y ruido" nota="SDM · SDA · RenoBo">
      <Fila k="Reserva vial en el lote" v={c.rvLote ? (c.rvLote.length ? c.rvLote.join(' · ') + (c.rvPct != null ? ` (${c.rvPct} % del lote)` : '') : 'Ninguna') : 'Sin respuesta'} />
      <Fila k="Reservas a 300 m" v={c.rv300 ? (c.rv300.length ? c.rv300.join(' · ') : 'Ninguna') : 'Sin respuesta'} />
      <Fila k="Metro L1" v={G.metro_limite_intervencion === 'Fuera' ? 'Fuera del límite de intervención' : G.metro_limite_intervencion || 'Sin respuesta'} />
      <Fila k="RenoBo" v={G.renobo_predio === 'No' && G.renobo_area_oportunidad === 'No' ? 'No es predio ni área de oportunidad' : `Predio: ${G.renobo_predio || '—'} · área de oportunidad: ${G.renobo_area_oportunidad || '—'}`} />
      <Fila k="Plusvalía" v={G.plusvalia_liquidada || 'Sin respuesta'} />
      <Fila k="Ruido diurno / nocturno" v={A.err ? 'Sin respuesta' : `${ruido('Diurno ordinario')} / ${ruido('Nocturno ordinario')} dB(A)`} />
      <Fila k="TransMilenio más cercano" v={tm ? `${tm.NOMBRE_LUGAR} · ${nf(tm.DISTANCIA_CAMINANDO / 1000, 1)} km a pie` : 'Sin dato'} origen="cruce" />
    </Caja>
  </>
  return <Seccion n={4} id="s-ent" titulo="Entorno y servicios" pildora={pildora} detalle={detalle} abierto={abierto} alternar={alternar}>{filaAmen}</Seccion>
}

function PrediosValor({ d, predios, base, abierto, alternar }) {
  const V = d.valor_referencia_suelo_m2 || {}, av = d.avaluo_catastral || {}
  const clase = Object.values(d.predios_p360 || {}).map((p) => p.GN_CLASE_PREDIO).find(Boolean)
  const conViv = Object.values(d.predios_p360 || {}).filter((p) => +p.GN_AREA_USO_RESIDENCIAL > 0).length
  const p0 = predios[0] || {}
  const sinAnio = av.total && !av.anio
  const detalle = <>
    <Caja t={`Predios en el lote${clase ? ' · ' + clase.toLowerCase() : ''}`} nota={`${predios.length} predios${conViv ? ` · ${conViv} con vivienda` : ''}`}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead><tr style={{ borderBottom: '1px solid #E3E7ED' }}>{['CHIP', 'Unidad', 'Matrícula'].map((h) => <th key={h} style={{ textAlign: 'left', fontSize: 11, fontWeight: 500, color: '#5B6573', padding: '6px 8px 6px 0' }}>{h}</th>)}{['Terreno m²', 'Constr. m²'].map((h) => <th key={h} style={{ textAlign: 'right', fontSize: 11, fontWeight: 500, color: '#5B6573', padding: '6px 0 6px 8px' }}>{h}</th>)}</tr></thead>
          <tbody>{predios.map((p) => (
            <tr key={p.PRECHIP} style={{ borderBottom: '1px solid #EEF0F3' }}>
              <td style={{ ...S.mono, fontSize: 12, padding: '7px 8px 7px 0' }}>{p.PRECHIP}</td>
              <td style={{ padding: '7px 8px 7px 0' }}>{unidad(p.PREDIRECC, base)}</td>
              <td style={{ ...S.mono, fontSize: 12, padding: '7px 8px 7px 0' }}>{p.matricula || 'Sin dato'}</td>
              <td style={{ textAlign: 'right', padding: '7px 0 7px 8px' }}>{nf(p.PREATERRE, 2)}</td>
              <td style={{ textAlign: 'right', padding: '7px 0 7px 8px' }}>{nf(p.PREACONST, 1)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p style={{ margin: 0, fontSize: 12, color: '#5B6573' }}>Destino {p0.PRECDESTIN || '—'} · vetustez {p0.PREVETUSTZ || '—'}{p0.matricula ? ' · ORIP ' + p0.matricula.slice(0, 3) : ''} · {(d.licencias || []).length ? `${d.licencias.length} licencia(s) registrada(s) en el lote` : 'sin licencias registradas en el lote'}.</p>
    </Caja>
    <Caja t="Valor" nota="Valores con año">
      <Grid n={2} gap={8}>
        <Mini k="Valor de referencia del suelo" v={V.valor ? `${dinero(V.valor)} /m² · ${V.anio || 'sin año'}` : 'Sin dato'} sub={`Manzana ${V.manzana || '—'} · Mapas Bogotá`} />
        <Mini k="Avalúo catastral total" v={av.total ? dinero(av.total) + (av.anio ? ' · ' + av.anio : '') : 'Sin dato'} sub={`${(av.predios || []).length} predios · Catastro (UAECD)`} />
      </Grid>
      {V.historico?.length > 1 && <p style={{ margin: 0, fontSize: 12, color: '#5B6573' }}>Histórico de la manzana: {V.historico.slice(0, 6).map((x) => `${x.anio}: ${dinero(x.valor)}`).join(' · ')}</p>}
      {sinAnio && <Aviso>El avalúo llega <b>sin año</b>. Ningún valor en dinero entra sin su año: completar antes de usar.</Aviso>}
    </Caja>
    <Caja t="Propietarios" nota="Área restringida">
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', borderRadius: 10, background: '#F6F7F9' }}><Ic k="candado" /><span style={{ fontSize: 12, color: '#5B6573' }}>Capítulo apagado: no se consulta hasta definir el uso legal de los datos personales.</span></div>
    </Caja>
  </>
  return (
    <Seccion n={5} id="s-pred" titulo="Predios y valor" pildora={<Pildora nivel={sinAnio ? 'Condicionante' : 'Sin afectación'} texto={sinAnio ? 'Revisar' : 'Con año'} />} detalle={detalle} abierto={abierto} alternar={alternar}>
      <Grid n={3}>
        <Dato k="Predios" v={`${predios.length}${clase ? ' · ' + clase.toLowerCase() : ''}`} />
        <Dato k="Valor de referencia del suelo" v={V.valor ? `${dinero(V.valor)} /m² · ${V.anio || 'sin año'}` : 'Sin dato'} />
        <Dato k="Avalúo catastral" v={av.total ? `${dinero(av.total)} · ${av.anio || 'sin año'}` : 'Sin dato'} extra={sinAnio ? <Ic k="aviso" /> : null} />
      </Grid>
    </Seccion>
  )
}

function Edificabilidad() {
  const t = (k, sub, color) => (
    <div style={{ ...S.tarjeta, padding: 14, borderTop: `4px solid ${color}` }}>
      <span style={{ display: 'block', fontSize: 12, color: '#5B6573' }}>{k}</span>
      <span style={{ display: 'block', fontSize: 18, fontWeight: 600, color: '#9AA3B0', marginTop: 6 }}>Pendiente</span>
      <span style={{ display: 'block', fontSize: 11, color: '#5B6573', marginTop: 2 }}>{sub}</span>
    </div>
  )
  return (
    <Seccion n={6} id="s-edif" titulo="Análisis de edificabilidad básico">
      <Pendiente>Pendiente del motor del 555. El índice, las áreas y las unidades se calculan con el tratamiento y el área del lote, y quedan como sugeridos hasta que una persona los confirma.</Pendiente>
      <Grid n={4}>
        {t('Índice de construcción', 'Lo entrega el motor según el tratamiento', '#2448C8')}
        {t('m² construidos', 'Área base × índice', '#0E9F6E')}
        {t('m² vendibles', 'Según eficiencia vendible', '#0E9F6E')}
        {t('Unidades', 'Según el producto', '#0E9F6E')}
      </Grid>
    </Seccion>
  )
}

function LineaTiempo({ d }) {
  const hall = (d.condicionantes?.estructuras || []).flatMap((e) => e.hallazgos).filter((h) => h.tramites && h.nivel !== 'Sin información')
  return (
    <Seccion n={7} id="s-linea" titulo="Línea de tiempo del proyecto">
      <Pendiente>Pendiente: las duraciones salen del repositorio de trámites y del motor del 555, y quedan como sugeridas hasta que una persona las confirma.</Pendiente>
      {hall.length > 0 && (
        <Caja t="Lo que este lote le suma al cronograma" nota="Trámites de las reglas que aplican">
          {hall.map((h, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'baseline', padding: '8px 0', borderBottom: '1px solid #EEF0F3', fontSize: 13 }}>
              <span style={S.regla}>{h.regla}</span><span style={{ flex: 1 }}>{h.texto}</span>
              <span style={{ display: 'flex', gap: 4 }}>{h.tramites.split(/,\s*/).map((t) => <span key={t} style={S.tramite}>{t}</span>)}</span>
            </div>
          ))}
        </Caja>
      )}
    </Seccion>
  )
}

function EstadoConsulta({ d, aviso }) {
  const sinResp = (d.capas_sdp?.fallas || 0) + (d.ambiente?.fails || 0) + (d.parques_eep?.fails || 0) + (d.cota_rasante?.fallas || 0)
  const fecha = new Date(d.consultado).toLocaleString('es-CO', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'America/Bogota' })
  return (
    <div style={{ marginTop: 8, padding: '16px 18px', borderRadius: 12, border: '1px solid #E3E7ED', background: '#FAFBFC', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, marginRight: 4 }}>Estado de la consulta</span>
        <Pildora nivel={d.condicionantes?.global || 'Sin información'} />
        <Pildora texto={`${d.capas_sdp?.total ?? '—'} capas de la SDP`} icono="sinaf" />
        <Pildora texto={sinResp ? `${sinResp} sin respuesta` : 'Todas respondieron'} icono={sinResp ? 'cond' : 'sinaf'} />
        <Pildora texto="Propietarios no consultados" icono="candado" />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={aviso} style={{ height: 42, padding: '0 22px', borderRadius: 8, border: 0, background: '#2448C8', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Crear hoja de vida</button>
        <button onClick={aviso} style={{ height: 42, padding: '0 16px', borderRadius: 8, border: '1px solid #C9CFD8', background: '#fff', color: '#0F1720', fontSize: 13, cursor: 'pointer' }}>Englobar</button>
        <button onClick={aviso} style={{ height: 42, padding: '0 16px', borderRadius: 8, border: '1px solid #C9CFD8', background: '#fff', color: '#0F1720', fontSize: 13, cursor: 'pointer' }}>Enviar al motor 555</button>
      </div>
      <div style={{ fontSize: 11, color: '#5B6573', lineHeight: 1.5 }}>
        Consultado el {fecha} · {nf(d.duracion_s, 0)} s · consulta preliminar con datos abiertos; no reemplaza los conceptos oficiales.<br />
        Fuentes: Catastro Bogotá · SDP Predio 360° · SDP norma POT 555 · IDIGER · SDA · EAAB · Jardín Botánico · IDPC · DADEP · IDRD · Mapas Bogotá.
      </div>
    </div>
  )
}

// ---------- pantalla ----------
const CAPITULOS = [['s-res', 'Resumen'], ['s-cond', 'Condicionantes'], ['s-norma', 'Norma y altura'], ['s-ent', 'Entorno y servicios'], ['s-pred', 'Predios y valor'], ['s-edif', 'Edificabilidad básica'], ['s-linea', 'Línea de tiempo']]

function tipoBusqueda(q) {
  const t = q.replace(/\s/g, '')
  if (/^AAA\w{8}$/i.test(t)) return 'CHIP'
  if (/^\d{10}(\d{2})?$/.test(t)) return 'Código de lote'
  if (/^0?\d{2,3}[A-Z]-?\d+$/i.test(t)) return 'Matrícula'
  return 'Dirección'
}

export default function FichaLote({ NavLateral }) {
  const marco = useRef(null)
  const navegar = useNavigate()
  const [d, setD] = useState(null)
  const [estado, setEstado] = useState(null)
  const [q, setQ] = useState('')
  const [grande, setGrande] = useState(false)
  const [abiertos, setAbiertos] = useState({})
  const [activo, setActivo] = useState('s-res')
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    const oir = (e) => {
      if (e.origin !== location.origin || e.data?.origen !== 'piloto') return
      if (e.data.tipo === 'estado') setEstado({ texto: e.data.mensaje, fin: e.data.fin })
      if (e.data.tipo === 'ficha') { setD(e.data.datos); setEstado(null); setAbiertos({}); setGrande(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
    }
    window.addEventListener('message', oir)
    return () => window.removeEventListener('message', oir)
  }, [])
  useEffect(() => { marco.current?.contentWindow?.postMessage({ origen: 'origen-ia', tipo: 'redimensionar' }, location.origin) }, [grande, d])
  useEffect(() => {
    if (!d) return
    const obs = new IntersectionObserver((ent) => { const v = ent.filter((x) => x.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActivo(v.target.id) }, { rootMargin: '0px 0px -70% 0px' })
    CAPITULOS.forEach(([id]) => { const el = document.getElementById(id); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [d])

  const buscar = (e) => { e.preventDefault(); if (q.trim()) marco.current?.contentWindow?.postMessage({ origen: 'origen-ia', tipo: 'buscar', q: q.trim() }, location.origin) }
  const proximamente = () => { setAviso('Próximamente: esta acción todavía no está construida.'); setTimeout(() => setAviso(null), 2600) }
  const alternar = (k) => () => setAbiertos((o) => ({ ...o, [k]: !o[k] }))
  const ir = (id) => (e) => { e.preventDefault(); setActivo(id); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }

  const L = d?.lote?.predio360 || {}
  const predios = d ? [...(d.predios || [])].sort((a, b) => String(a.PREDIRECC).localeCompare(String(b.PREDIRECC), 'es', { numeric: true })) : []
  const base = sinUnidad(predios[0]?.PREDIRECC || d?.direccion || '')
  const altoMapa = !d || grande ? 520 : 230

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: '100vh', background: '#F6F7F9', color: '#0F1720', fontFamily: 'Inter, system-ui, sans-serif', fontFeatureSettings: '"tnum" 1' }}>
      {NavLateral}
      <div style={{ flex: '999 1 640px', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header style={{ background: '#fff', borderBottom: '1px solid #E3E7ED', padding: '12px 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: '1 1 300px' }}>
            <div style={{ fontSize: 12, color: '#5B6573', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <a href="/" onClick={(e) => { e.preventDefault(); navegar('/') }} style={{ color: '#5B6573', textDecoration: 'none' }}>Inicio</a><span aria-hidden="true">/</span>
              <a href="/ciudad" onClick={(e) => { e.preventDefault(); navegar('/ciudad') }} style={{ color: '#5B6573', textDecoration: 'none' }}>Nuevo predio en estudio</a><span aria-hidden="true">/</span>
              <span style={{ color: '#0F1720' }}>Bogotá</span>
            </div>
            <h1 style={{ margin: '2px 0 0', fontSize: 20, fontWeight: 600 }}>Nuevo predio en estudio</h1>
          </div>
          <form onSubmit={buscar} role="search">
            <label style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, height: 36, padding: '0 12px', border: '1px solid #2448C8', borderRadius: 8, background: '#fff', minWidth: 300 }}>
              <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}>Buscar predio</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Dirección, CHIP, matrícula o código de lote" style={{ border: 0, outline: 0, fontSize: 13, flex: 1, minWidth: 0, fontFamily: 'inherit' }} />
              {q.trim() && <span style={{ fontSize: 11, color: '#1A3699', background: '#EEF2FD', padding: '2px 6px', borderRadius: 4 }}>{tipoBusqueda(q)}</span>}
            </label>
          </form>
          <a href="/ciudad" onClick={(e) => { e.preventDefault(); navegar('/ciudad') }} style={{ height: 36, padding: '0 12px', border: '1px solid #E3E7ED', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#0F1720', textDecoration: 'none', background: '#fff' }}>Bogotá<span style={{ color: '#5B6573' }}>▾</span></a>
          <button onClick={proximamente} style={{ height: 36, padding: '0 12px', border: '1px solid #DDD3FD', background: '#F6F3FF', color: '#4B2DB8', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>Preguntar a ARKA</button>
        </header>
        <div style={{ flex: 1, display: 'flex', minHeight: 0, background: '#fff' }}>
          <aside aria-label="Ubicación e índice de la ficha" style={{ flex: d ? '0 0 300px' : '1 1 auto', position: 'sticky', top: 0, alignSelf: 'flex-start', display: 'flex', flexDirection: 'column', gap: 14, padding: d ? '20px 0 20px 24px' : 24, transition: 'flex-basis .2s' }}>
            <div style={{ position: 'relative', height: d ? altoMapa : 'calc(100vh - 110px)', borderRadius: 12, overflow: 'hidden', border: '1.5px solid #D5DAE1' }}>
              <iframe ref={marco} src="/piloto/index.html?embebido=1" title="Mapa de lotes de Bogotá" style={{ width: '100%', height: '100%', border: 0 }} />
              {d && <div style={{ position: 'absolute', left: 8, right: 8, bottom: 8, display: 'flex', gap: 6 }}>
                <button onClick={() => setGrande(!grande)} style={{ flex: 1, height: 30, borderRadius: 7, border: '1px solid #C9CFD8', background: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>{grande ? 'Reducir mapa' : 'Ampliar mapa'}</button>
                <button onClick={() => { setD(null); setQ('') }} style={{ height: 30, padding: '0 10px', borderRadius: 7, border: '1px solid #C9CFD8', background: '#fff', fontSize: 12, color: '#0F1720', cursor: 'pointer' }}>Cambiar lote</button>
              </div>}
            </div>
            {d && (
              <nav aria-label="Capítulos de la ficha" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.06em', color: '#5B6573', padding: '0 10px 4px' }}>EN ESTA FICHA</div>
                {CAPITULOS.map(([id, t], i) => (
                  <a key={id} href={'#' + id} onClick={ir(id)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8, textDecoration: 'none', color: '#0F1720', fontSize: 13, background: activo === id ? '#EEF2FD' : 'transparent', fontWeight: activo === id ? 600 : 400 }}>
                    <span style={{ width: 20, height: 20, borderRadius: '50%', border: `1.5px solid ${activo === id ? '#2448C8' : '#C5CBD3'}`, fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                    <span style={{ flex: 1 }}>{t}</span>
                  </a>
                ))}
              </nav>
            )}
            {!d && (
              <div style={{ position: 'absolute', top: 36, right: 36, maxWidth: 320, background: '#fff', border: '1px solid #E3E7ED', borderRadius: 12, padding: '14px 16px', boxShadow: '0 4px 16px rgba(15,23,32,.08)', fontSize: 13, lineHeight: 1.45 }}>
                {estado ? <span style={{ color: estado.fin ? '#0F1720' : '#5B6573' }}>{estado.texto}</span> : <>
                  <b style={{ display: 'block', fontSize: 14, marginBottom: 4 }}>Busca o toca un lote</b>
                  Escribe arriba la dirección, el CHIP, la matrícula o el código de lote, o acércate al mapa y haz clic sobre un lote.
                </>}
              </div>
            )}
          </aside>
          {d && (
            <main style={{ flex: 1, minWidth: 0, padding: '20px 28px 28px' }}>
              {estado && !estado.fin && <div style={{ marginBottom: 10 }}><Pendiente>{estado.texto}</Pendiente></div>}
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, paddingBottom: 14 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.06em', color: '#5B6573' }}>FICHA NORMATIVA DEL LOTE</div>
                  <h2 style={{ margin: '2px 0 0', fontSize: 26, fontWeight: 700, letterSpacing: '-0.01em' }}>{base || 'Lote ' + d.lote.codigo}</h2>
                  <div style={{ fontSize: 13, color: '#5B6573', marginTop: 2 }}>
                    {[titulo(d.barrio), titulo(d.localidad)].filter(Boolean).join(' · ')}{(d.barrio || d.localidad) && ' · '}
                    <span style={{ ...S.mono, fontSize: 12 }}>Lote {d.lote.codigo}</span> · <span style={{ ...S.mono, fontSize: 12 }}>Mz {d.lote.manzana}</span>
                  </div>
                </div>
              </div>
              <Resumen d={d} L={L} predios={predios} base={base} />
              <Condicionantes d={d} abierto={!!abiertos.cond} alternar={alternar('cond')} />
              <NormaAltura d={d} L={L} abierto={!!abiertos.norma} alternar={alternar('norma')} />
              <Entorno d={d} L={L} abierto={!!abiertos.ent} alternar={alternar('ent')} />
              <PrediosValor d={d} predios={predios} base={base} abierto={!!abiertos.pred} alternar={alternar('pred')} />
              <Edificabilidad />
              <LineaTiempo d={d} />
              <EstadoConsulta d={d} aviso={proximamente} />
            </main>
          )}
        </div>
      </div>
      {aviso && <div role="status" className="aviso-flotante">{aviso}</div>}
    </div>
  )
}
