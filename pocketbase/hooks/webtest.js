/// <reference path="../pb_data/types.d.ts" />
// TEMPORÁRIO — teste de alcance de internet a partir do backend.
// GET /backend/v1/_webtest?url=...  → status e amostra do corpo
routerAdd('GET', '/backend/v1/_webtest', (e) => {
  const alvo =
    e.requestInfo().query?.url || 'https://pt.wikipedia.org/api/rest_v1/page/summary/Facilities'
  const out = { alvo }
  try {
    const res = $http.send({
      url: alvo,
      method: 'GET',
      timeout: 20,
      headers: { 'User-Agent': 'Mozilla/5.0' },
    })
    out.status = res.statusCode
    let corpo = ''
    try {
      corpo = new TextDecoder().decode(res.body)
    } catch (_) {
      corpo = String(res.json || '')
    }
    out.amostra = corpo.slice(0, 400)
  } catch (err) {
    out.erro = String(err)
  }
  return e.json(200, out)
})
