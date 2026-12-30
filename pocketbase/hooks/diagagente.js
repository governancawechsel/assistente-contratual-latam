/// <reference path="../pb_data/types.d.ts" />
/**
 * DIAGNÓSTICO TEMPORÁRIO — mede o tempo do próprio agente.
 *
 * POR QUE EXISTE: o envio estoura em ~15s e a pessoa vê tela vazia. Já sabemos
 * que a montagem do prompt custa ~20ms no banco e que as buscas externas
 * respondem em 0,1s — então o tempo está no runtime do agente (modelo + memória
 * RAG + ferramentas). Esta rota chama o agente com uma pergunta mínima e devolve
 * quanto tempo ele levou, sem streaming.
 *
 * GET /backend/v1/_diag/agente
 */
routerAdd(
  'GET',
  '/backend/v1/_diag/agente',
  (e) => {
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Faça login.')

    const out = { passos: [], erro: '' }
    const t0 = Date.now()

    // 1) Criar/obter conversa
    let conv = null
    const t1 = Date.now()
    try {
      conv = $ai.agent('assistente-contratual').getOrCreateConversation({ user_id: userId })
      out.passos.push({ nome: 'getOrCreateConversation', ms: Date.now() - t1 })
    } catch (err) {
      out.passos.push({
        nome: 'getOrCreateConversation',
        ms: Date.now() - t1,
        erro: String(err).slice(0, 200),
      })
      out.erro = 'falha ao obter conversa'
      out.totalMs = Date.now() - t0
      return e.json(200, out)
    }

    // 2) Chamada mínima ao agente, sem streaming, pergunta curta.
    const t2 = Date.now()
    try {
      const r = $ai.agent('assistente-contratual').chat({
        user_id: userId,
        conversation_id: conv.id,
        message: 'Quanto é 2+2? Responda apenas o número.',
        stream: false,
      })
      out.passos.push({
        nome: 'chat (pergunta mínima, sem stream)',
        ms: Date.now() - t2,
        charsResposta: String((r && r.content) || '').length,
        iteracoes: r && r.iterations,
      })
    } catch (err) {
      out.passos.push({ nome: 'chat', ms: Date.now() - t2, erro: String(err).slice(0, 300) })
    }

    out.totalMs = Date.now() - t0
    return e.json(200, out)
  },
  $apis.requireAuth(),
)
