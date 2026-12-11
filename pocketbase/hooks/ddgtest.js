/// <reference path="../pb_data/types.d.ts" />
// TEMPORÁRIO — testa só a chamada ao DuckDuckGo a partir do backend.
routerAdd('GET', '/backend/v1/_ddg', (e) => {
  const termo = e.requestInfo().query?.q || 'facilities'
  const url =
    'https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1&q=' +
    encodeURIComponent(termo)
  const out = { url: url }
  try {
    const res = $http.send({
      url: url,
      method: 'GET',
      timeout: 15,
      headers: {
        'User-Agent':
          'AssistenteContratualWechsel/1.0 (duvidas sobre contrato; contato governanca@wechsel.com.br)',
        Accept: 'application/json',
      },
    })
    out.status = res.statusCode
    out.temJson = !!res.json
    try {
      const j = res.json || {}
      out.heading = String(j.Heading || '').slice(0, 60)
      out.abstractLen = String(j.AbstractText || '').length
    } catch (err) {
      out.erroJson = String(err)
    }
  } catch (err) {
    out.transporte = String(err)
  }
  return e.json(200, out)
})
