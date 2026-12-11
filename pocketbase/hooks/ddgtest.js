/// <reference path="../pb_data/types.d.ts" />
// TEMPORÁRIO — isola a diferença entre a chamada que funciona e a do _web.
routerAdd('GET', '/backend/v1/_ddg2', (e) => {
  const termo = e.requestInfo().query?.q || 'facilities'
  const UA =
    'AssistenteContratualWechsel/1.0 (duvidas sobre contrato de manutencao predial; contato governanca@wechsel.com.br)'
  const url =
    'https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1&q=' +
    encodeURIComponent(termo)

  const out = { testes: [] }

  const variantes = [
    { nome: 'so-UA', headers: { 'User-Agent': UA, Accept: 'application/json' } },
    {
      nome: 'com-lang',
      headers: {
        'User-Agent': UA,
        Accept: 'application/json',
        'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
      },
    },
    {
      nome: 'lang-en',
      headers: {
        'User-Agent': UA,
        Accept: 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    },
  ]

  for (let i = 0; i < variantes.length; i++) {
    const r = { nome: variantes[i].nome }
    try {
      const res = $http.send({
        url: url,
        method: 'GET',
        timeout: 12,
        headers: variantes[i].headers,
      })
      r.status = res.statusCode
      const j = res.json || {}
      r.heading = String(j.Heading || '').slice(0, 30)
      r.abstractLen = String(j.AbstractText || '').length
    } catch (err) {
      r.transporte = String(err).slice(0, 60)
    }
    out.testes.push(r)
  }
  return e.json(200, out)
})
