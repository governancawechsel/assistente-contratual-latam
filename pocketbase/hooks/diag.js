/// <reference path="../pb_data/types.d.ts" />
/**
 * Diagnóstico da conta da OpenAI.
 *
 * GET /backend/v1/_diag/openai → devolve status, código e mensagem do erro que
 * a OpenAI retorna, e o valor gasto que a própria API informar.
 *
 * Por que existe: quando a geração de imagem falha, o hook esconde o detalhe do
 * usuário (correto) e a mensagem fica só no log. Para saber se o problema é
 * falta de saldo, chave inválida ou limite de uso, é preciso LER o código.
 * Esta rota devolve apenas o erro — nunca a chave, nunca o cabeçalho.
 */
routerAdd(
  'GET',
  '/backend/v1/_diag/openai',
  (e) => {
    if (!e.auth?.id) return e.unauthorizedError('Faça login.')

    let chave = ''
    try {
      chave = String($secrets.get('OPENAI_API_KEY') || '')
    } catch (err) {
      chave = ''
    }
    if (!chave) {
      return e.json(200, {
        configurada: false,
        observacao: 'O secret OPENAI_API_KEY não está definido neste backend.',
      })
    }

    const saida = {
      configurada: true,
      prefixo: chave.slice(0, 7),
      comprimento: chave.length,
      testes: [],
    }

    // 1) /v1/models — diz se a chave autentica e se a conta está ativa.
    let res = null
    try {
      res = $http.send({
        url: 'https://api.openai.com/v1/models',
        method: 'GET',
        timeout: 20,
        headers: { Authorization: 'Bearer ' + chave },
      })
    } catch (err) {
      saida.testes.push({ rota: '/v1/models', transporte: String(err).slice(0, 200) })
      return e.json(200, saida)
    }
    let corpo = null
    try {
      corpo = res.json || null
    } catch (err) {
      corpo = null
    }
    saida.testes.push({
      rota: '/v1/models',
      status: res.statusCode,
      codigo: corpo && corpo.error ? String(corpo.error.code || '') : '',
      tipo: corpo && corpo.error ? String(corpo.error.type || '') : '',
      mensagem: corpo && corpo.error ? String(corpo.error.message || '').slice(0, 300) : '',
      modelos: corpo && corpo.data ? corpo.data.length : 0,
    })

    // 2) Uma geração mínima: revela saldo/limite sem gerar imagem útil.
    //    (gpt-image-1-alias mínimo, 1 imagem, qualidade baixa)
    let res2 = null
    try {
      res2 = $http.send({
        url: 'https://api.openai.com/v1/images/generations',
        method: 'POST',
        timeout: 90,
        headers: {
          Authorization: 'Bearer ' + chave,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-image-2',
          prompt: 'teste de cota',
          size: '1024x1024',
          n: 1,
          quality: 'low',
        }),
      })
    } catch (err) {
      saida.testes.push({ rota: '/v1/images/generations', transporte: String(err).slice(0, 200) })
      return e.json(200, saida)
    }
    let corpo2 = null
    try {
      corpo2 = res2.json || null
    } catch (err) {
      corpo2 = null
    }
    saida.testes.push({
      rota: '/v1/images/generations',
      status: res2.statusCode,
      codigo: corpo2 && corpo2.error ? String(corpo2.error.code || '') : '',
      tipo: corpo2 && corpo2.error ? String(corpo2.error.type || '') : '',
      mensagem: corpo2 && corpo2.error ? String(corpo2.error.message || '').slice(0, 300) : '',
      ok: res2.statusCode === 200,
    })

    return e.json(200, saida)
  },
  $apis.requireAuth(),
)
