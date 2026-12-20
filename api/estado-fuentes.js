// Revisa desde el servidor si cada fuente oficial responde. Paso 4 del protocolo de respaldo.
const FUENTES = {
  'Catastro · lotes': 'https://serviciosgis.catastrobogota.gov.co/arcgis/rest/services/catastro/lote/MapServer/0?f=json',
  'SDP · norma POT 555': 'https://serviciosg.sdp.gov.co/server/rest/services/POT555/NORMA_URBAN%C3%8DSTICA_Y_OT/MapServer?f=json',
  'SDP · Predio360': 'https://serviciosg.sdp.gov.co/server/rest/services/predio_360/Predio360/MapServer?f=json',
  'Catastro · riesgo': 'https://serviciosgis.catastrobogota.gov.co/arcgis/rest/services/emergencias/gestionriesgos/MapServer?f=json',
  'SDA · sistema hídrico': 'https://mapas.ambientebogota.gov.co/server/rest/services/EEP/Sistema_Hidrico/MapServer?f=json',
  'EAAB · acueducto': 'https://www.acueducto.com.co/sigueserverpublish/rest/services/ACUEDUCTO_SERVICIOS/RedAcueducto/MapServer?f=json',
  'DADEP · SIGDEP': 'https://gisvector.dadep.gov.co/arcgis/rest/services/SIGDEP/DADEP/MapServer/6?f=json',
  'JBB · árboles': 'https://geoportal.jbb.gov.co/agc/rest/services/IDECA/CensoArbol/MapServer/0?f=json',
  'IDRD · parques': 'https://visorsrv.idrd.gov.co/srv/rest/services/ParquesIDRD/Parques/MapServer/0?f=json',
}

export default async function handler(req, res) {
  const resultados = await Promise.all(
    Object.entries(FUENTES).map(async ([nombre, url]) => {
      const inicio = Date.now()
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(12000) })
        const d = await r.json().catch(() => ({}))
        const ok = r.ok && !d.error
        return { nombre, responde: ok, detalle: ok ? 'ok' : d.error?.message || 'HTTP ' + r.status, ms: Date.now() - inicio,
          actualizado: d.editingInfo?.lastEditDate ? new Date(d.editingInfo.lastEditDate).toISOString() : null }
      } catch (e) {
        return { nombre, responde: false, detalle: e.name === 'TimeoutError' ? 'sin respuesta en 12 s' : e.message, ms: Date.now() - inicio }
      }
    })
  )
  res.setHeader('Cache-Control', 'no-store')
  res.status(200).json({ revisado: new Date().toISOString(), desde: process.env.VERCEL_REGION || 'local', resultados })
}
