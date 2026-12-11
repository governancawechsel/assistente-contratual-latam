/// <reference path="../pb_data/types.d.ts" />
// TEMPORÁRIO — sonda se o broker de IA do Skip oferece geração de imagem.
routerAdd('GET', '/backend/v1/_imgprobe', (e) => {
  const out = { tentativas: [] }
  const urls = []
  try {
    urls.push(String($secrets.get('SKIP_AI_CHAT_URL') || ''))
  } catch (err) {
    out.erroChat = String(err)
  }
  try {
    urls.push(String($secrets.get('SKIP_AI_BROKER_URL') || ''))
  } catch (err) {
    out.erroBroker = String(err)
  }
  out.base = urls

  for (let i = 0; i < urls.length; i++) {
    const base = urls[i]
    if (!base) continue
    const r = { base: base }
    try {
      const res = $http.send({
        url: base.replace(/\/+$/, '') + '/models',
        method: 'GET',
        timeout: 10,
        headers: { Accept: 'application/json' },
      })
      r.modelsStatus = res.statusCode
      let txt = ''
      try {
        txt = JSON.stringify(res.json || '')
      } catch (err) {
        txt = ''
      }
      r.modelsAmostra = txt.slice(0, 400)
    } catch (err) {
      r.erroModels = String(err)
    }
    out.tentativas.push(r)
  }
  return e.json(200, out)
})
