/// <reference path="../pb_data/types.d.ts" />
// TEMPORÁRIO — inspeciona os campos que o DDG devolve do backend.
routerAdd('GET', '/backend/v1/_ddg2', (e) => {
  const termo = e.requestInfo().query?.q || 'facilities'
  const UA =
    'AssistenteContratualWechsel/1.0 (duvidas sobre contrato de manutencao predial; contato governanca@wechsel.com.br)'
  const url =
    'https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1&q=' +
    encodeURIComponent(termo)
  const out = { termo: termo }
  try {
    const res = $http.send({
      url: url,
      method: 'GET',
      timeout: 12,
      headers: { 'User-Agent': UA, Accept: 'application/json' },
    })
    out.status = res.statusCode
    const j = res.json || null
    out.temJson = !!j
    if (j) {
      out.chaves = Object.keys(j)
      out.heading = String(j.Heading || '').slice(0, 60)
      out.abstractLen = String(j.AbstractText || '').length
      out.definicao = String(j.Definition || '').slice(0, 300)
      out.defSource = String(j.DefinitionSource || '').slice(0, 60)
      out.answerType = String(j.AnswerType || '').slice(0, 40)
      out.entity = String(j.Entity || '').slice(0, 60)
      out.resultados = (j.Results || []).length
      out.redirect = String(j.Redirect || '').slice(0, 80)
    }
  } catch (err) {
    out.transporte = String(err).slice(0, 100)
  }
  return e.json(200, out)
})
