/// <reference path="../pb_data/types.d.ts" />
// Teste 2: fontes JSON (Wikipedia PT e DuckDuckGo Instant Answer).
routerAdd('GET', '/backend/v1/_t2', (e) => {
  const out = { provas: [] }

  function prova(nome, url) {
    const r = { nome: nome, url: url }
    try {
      const res = $http.send({
        url: url,
        method: 'GET',
        timeout: 12,
        headers: {
          'User-Agent': 'AssistenteContratual/1.0 (governanca@wechsel.com.br)',
          Accept: 'application/json',
        },
      })
      r.status = res.statusCode
      try {
        r.jsonOk = !!res.json
        const j = res.json
        if (j && j.query && j.query.search) r.titulos = j.query.search.length
        if (j && j.query && j.query.pages) r.paginas = Object.keys(j.query.pages).length
        if (j && j.AbstractText !== undefined) r.temResumo = String(j.AbstractText).length
        if (j && j.Heading) r.heading = String(j.Heading).slice(0, 60)
      } catch (err) {
        r.jsonErro = String(err)
      }
    } catch (err) {
      r.erro = String(err)
    }
    out.provas.push(r)
  }

  prova(
    'wiki-busca',
    'https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=facilities&format=json&srlimit=3',
  )
  prova(
    'wiki-extrato',
    'https://pt.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=Facilities&format=json',
  )
  prova('ddg', 'https://api.duckduckgo.com/?q=facilities&format=json&no_html=1&skip_disambig=1')

  return e.json(200, out)
})
