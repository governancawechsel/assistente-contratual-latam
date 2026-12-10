/// <reference path="../pb_data/types.d.ts" />
// TEMPORÁRIO — teste de busca na web a partir do backend.
// GET /backend/v1/_webtest?url=...
routerAdd('GET', '/backend/v1/_webtest', (e) => {
  const alvo =
    e.requestInfo().query?.url ||
    'https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=facilities&format=json'
  const out = { alvo }
  try {
    const res = $http.send({
      url: alvo,
      method: 'GET',
      timeout: 25,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        Accept: 'application/json, text/html;q=0.9,*/*;q=0.8',
      },
    })
    out.status = res.statusCode
    let txt = ''
    try {
      txt = String(res.json ? JSON.stringify(res.json) : '')
    } catch (_) {
      txt = ''
    }
    if (!txt || txt === 'null') {
      try {
        const bytes = res.body
        const partes = []
        for (let i = 0; i < bytes.length && i < 1500; i++) {
          partes.push(bytes[i])
        }
        const dec = new TextDecoder('utf-8')
        txt = dec.decode(new Uint8Array(partes))
      } catch (err) {
        txt = 'decode falhou: ' + String(err)
      }
    }
    out.amostra = txt.slice(0, 600)
    out.tamanho = txt.length
  } catch (err) {
    out.erro = String(err)
  }
  return e.json(200, out)
})
