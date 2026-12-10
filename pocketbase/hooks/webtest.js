/// <reference path="../pb_data/types.d.ts" />
// Leitura de corpo de resposta HTTP, testado isoladamente.
routerAdd('GET', '/backend/v1/_t1', (e) => {
  const alvo =
    'https://pt.wikipedia.org/w/api.php?action=query&list=search&srformat=json&srsearch=facilities&format=json&srlimit=2'
  const out = { etapa: 'inicio' }
  try {
    const res = $http.send({
      url: alvo,
      method: 'GET',
      timeout: 20,
      headers: {
        'User-Agent': 'AssistenteContratual/1.0 (contato@wechsel.com.br)',
        Accept: 'application/json',
      },
    })
    out.status = res.statusCode
    out.temJson = !!res.json
    let t = ''
    try {
      t = JSON.stringify(res.json)
    } catch (err) {
      t = 'erro json: ' + String(err)
    }
    out.jsonTexto = String(t).slice(0, 500)
    out.temBody = !!res.body
    try {
      out.bodyTipo = Object.prototype.toString.call(res.body)
      out.bodyLen = res.body && res.body.length ? res.body.length : 0
    } catch (err) {
      out.bodyErro = String(err)
    }
  } catch (err) {
    out.erro = String(err)
  }
  return e.json(200, out)
})
