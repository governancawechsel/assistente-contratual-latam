/// <reference path="../pb_data/types.d.ts" />
// TEMPORÁRIO — a busca completa com o mesmo fluxo do _web, mostrando o passo do DDG.
routerAdd('GET', '/backend/v1/_ddg2', (e) => {
  const termo = e.requestInfo().query?.q || 'facilities'
  const UA =
    'AssistenteContratualWechsel/1.0 (duvidas sobre contrato de manutencao predial; contato governanca@wechsel.com.br)'

  const buscarJson = function (url, seg) {
    try {
      const res = $http.send({
        url: url,
        method: 'GET',
        timeout: seg || 10,
        headers: {
          'User-Agent': UA,
          Accept: 'application/json',
          'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
        },
      })
      if (res.statusCode !== 200) return null
      return res.json || null
    } catch (err) {
      return null
    }
  }

  const out = { termo: termo }
  const url =
    'https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1&q=' +
    encodeURIComponent(termo)

  // chamada 1: igual à do ddg()
  const j = buscarJson(url, 10)
  out.temJson = !!j
  if (j) {
    out.heading = String(j.Heading || '').slice(0, 40)
    out.abstractLen = String(j.AbstractText || '').length
    out.chaves = Object.keys(j).slice(0, 6)
  }
  return e.json(200, out)
})
