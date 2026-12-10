/// <reference path="../pb_data/types.d.ts" />
// Teste 4: decodificação correta do corpo e fontes gerais alternativas.
routerAdd('GET', '/backend/v1/_t4', (e) => {
  const q = e.requestInfo().query?.q || 'facilities management'
  const out = { q: q, provas: [] }

  function decodifica(res) {
    try {
      if (res.body && typeof res.body === 'object' && res.body.length !== undefined) {
        const bytes = new Uint8Array(res.body.length)
        for (let i = 0; i < res.body.length; i++) bytes[i] = res.body[i]
        return new TextDecoder('utf-8').decode(bytes)
      }
      return String(res.body)
    } catch (err) {
      return 'ERRO: ' + String(err)
    }
  }

  function prova(nome, url, tipo) {
    const r = { nome: nome }
    try {
      const res = $http.send({
        url: url,
        method: 'GET',
        timeout: 15,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36',
          Accept: tipo === 'html' ? 'text/html,application/xhtml+xml' : 'application/json',
          'Accept-Language': 'pt-BR,pt;q=0.9',
        },
      })
      r.status = res.statusCode
      const txt = decodifica(res)
      r.tamanho = txt.length
      r.amostra = txt.slice(0, 160)
    } catch (err) {
      r.erro = String(err)
    }
    out.provas.push(r)
  }

  prova('ddg-html', 'https://html.duckduckgo.com/html/?q=' + encodeURIComponent(q), 'html')
  prova('lite', 'https://lite.duckduckgo.com/lite/?q=' + encodeURIComponent(q), 'html')
  prova(
    'wiki',
    'https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=' +
      encodeURIComponent(q) +
      '&format=json&srlimit=3',
    'json',
  )

  return e.json(200, out)
})
