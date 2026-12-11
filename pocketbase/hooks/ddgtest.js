/// <reference path="../pb_data/types.d.ts" />
// TEMPORÁRIO — compara User-Agents contra o DuckDuckGo.
routerAdd('GET', '/backend/v1/_ddg', (e) => {
  const termo = e.requestInfo().query?.q || 'facilities'
  const url =
    'https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1&q=' +
    encodeURIComponent(termo)
  const out = { tentativas: [] }

  const UAS = [
    'AssistenteContratualWechsel/1.0 (contato governanca@wechsel.com.br)',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36',
    'curl/8.0',
  ]

  for (let i = 0; i < UAS.length; i++) {
    const r = { ua: UAS[i].slice(0, 40) }
    try {
      const res = $http.send({
        url: url,
        method: 'GET',
        timeout: 15,
        headers: { 'User-Agent': UAS[i], Accept: 'application/json' },
      })
      r.status = res.statusCode
      try {
        const j = res.json || {}
        r.heading = String(j.Heading || '').slice(0, 40)
        r.abstractLen = String(j.AbstractText || '').length
      } catch (err) {
        r.semJson = true
      }
    } catch (err) {
      r.transporte = String(err).slice(0, 80)
    }
    out.tentativas.push(r)
  }
  return e.json(200, out)
})
