/// <reference path="../pb_data/types.d.ts" />
// TEMPORÁRIO — compara as duas rotas da OpenAI com a mesma chave.
// GET /backend/v1/_api_probe → status e código de erro de cada rota
routerAdd('GET', '/backend/v1/_api_probe', (e) => {
  let chave = ''
  try {
    chave = String($secrets.get('OPENAI_API_KEY') || '')
  } catch (err) {
    chave = ''
  }
  if (!chave) return e.json(200, { erro: 'chave ausente' })

  const out = { rotas: [] }

  const tentar = function (nome, url, corpo) {
    const r = { rota: nome, url: url }
    try {
      const res = $http.send({
        url: url,
        method: 'POST',
        timeout: 40,
        headers: { Authorization: 'Bearer ' + chave, 'Content-Type': 'application/json' },
        body: JSON.stringify(corpo),
      })
      r.status = res.statusCode
      try {
        const j = res.json || {}
        if (j.error) {
          r.codigo = j.error.code || ''
          r.tipo = j.error.type || ''
          r.msg = String(j.error.message || '').slice(0, 120)
        } else {
          r.ok = true
          r.chaves = Object.keys(j).slice(0, 8)
        }
      } catch (err) {
        r.semJson = true
      }
    } catch (err) {
      r.transporte = String(err).slice(0, 100)
    }
    out.rotas.push(r)
  }

  // 1) Images API — a que o site usa hoje
  tentar('Images API', 'https://api.openai.com/v1/images/generations', {
    model: 'gpt-image-2',
    prompt: 'teste',
    n: 1,
    size: '1024x1024',
  })

  // 2) Responses API
  tentar('Responses API', 'https://api.openai.com/v1/responses', {
    model: 'gpt-4o-mini',
    input: 'ok',
    max_output_tokens: 5,
  })

  // 3) Chat Completions — referência
  tentar('Chat Completions', 'https://api.openai.com/v1/chat/completions', {
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: 'ok' }],
    max_tokens: 5,
  })

  return e.json(200, out)
})
