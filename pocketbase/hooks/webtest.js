/// <reference path="../pb_data/types.d.ts" />
// Teste 3: busca em enciclopédia + resultados gerais da web (HTML) e leitura de página.
routerAdd('GET', '/backend/v1/_t3', (e) => {
  const q = e.requestInfo().query?.q || 'facilities management'
  const out = { q: q, provas: [] }

  function prova(nome, url, html) {
    const r = { nome: nome }
    try {
      const res = $http.send({
        url: url,
        method: 'GET',
        timeout: 15,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36',
          Accept: html ? 'text/html,application/xhtml+xml' : 'application/json',
          'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
        },
      })
      r.status = res.statusCode
      if (!html) {
        r.jsonOk = !!res.json
        if (res.json && res.json.query && res.json.query.search) r.n = res.json.query.search.length
      } else {
        let txt = ''
        try {
          txt = new TextDecoder('utf-8').decode(res.body)
        } catch (err) {
          txt = 'decode: ' + String(err)
        }
        r.tamanho = txt.length
        r.amostra = txt.slice(0, 200)
        r.temResultado = txt.indexOf('result') >= 0
      }
    } catch (err) {
      r.erro = String(err)
    }
    out.provas.push(r)
  }

  prova(
    'wiki',
    'https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=' +
      encodeURIComponent(q) +
      '&format=json&srlimit=3',
  )
  prova('ddg-html', 'https://html.duckduckgo.com/html/?q=' + encodeURIComponent(q), true)
  prova('lite', 'https://lite.duckduckgo.com/lite/?q=' + encodeURIComponent(q), true)

  return e.json(200, out)
})
