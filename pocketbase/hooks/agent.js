/// <reference path="../pb_data/types.d.ts" />
/**
 * Endpoints do assistente contratual (agente nativo Skip Cloud).
 *
 * POST /backend/v1/agent/chat       — chat em streaming (SSE)
 * GET  /backend/v1/agent/conversations — conversas do usuário (para a sidebar)
 *
 * O agente persiste o turno (mensagem do usuário + resposta) nas tabelas
 * internas de conversa do runtime de agentes (escopadas por user_id real do
 * auth do PocketBase); o frontend mantém o espelho em chat_conversations /
 * chat_messages, consultável via SDK pelas regras de acesso das coleções.
 */
routerAdd(
  'POST',
  '/backend/v1/agent/chat',
  (e) => {
    const body = e.requestInfo().body || {}
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Faça login para conversar com o assistente.')

    const message = typeof body.message === 'string' ? body.message.trim() : ''
    if (!message) return e.badRequestError('A mensagem não pode ficar vazia.')
    if (message.length > 8000)
      return e.badRequestError('Mensagem muito longa (máx. 8000 caracteres).')

    const conversationId =
      typeof body.conversation_id === 'string' && body.conversation_id.length > 0
        ? body.conversation_id
        : null

    try {
      const conv = $ai.agent('assistente-contratual').getOrCreateConversation({
        user_id: userId,
        id: conversationId,
      })

      const iter = $ai.agent('assistente-contratual').chat({
        user_id: userId,
        conversation_id: conv.id,
        message,
        stream: true,
      })

      e.response.header().set('Content-Type', 'text/event-stream')
      e.response.header().set('Cache-Control', 'no-cache')
      e.response.header().set('X-Conversation-Id', conv.id)
      $response.stream(e, iter)
    } catch (err) {
      if (err instanceof SkipAiConfigError) {
        return e.json(503, { error: 'Assistente temporariamente indisponível.' })
      }
      if (err instanceof SkipAiAgentsError) {
        const status = err.status || 500
        return e.json(status, { error: status >= 500 ? 'Falha no assistente.' : err.message })
      }
      if (err instanceof SkipAiError) {
        const status = err.status || 502
        return e.json(status, {
          error: status >= 500 ? 'Assistente temporariamente indisponível.' : err.message,
        })
      }
      throw err
    }
  },
  $apis.requireAuth(),
)

routerAdd(
  'GET',
  '/backend/v1/agent/conversations',
  (e) => {
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Faça login para ver seu histórico.')
    const limitRaw = parseInt(e.requestInfo().query?.limit || '50', 10)
    const limit = Math.min(Math.max(Number.isNaN(limitRaw) ? 50 : limitRaw, 1), 100)
    return e.json(
      200,
      $ai.agent('assistente-contratual').listConversations({ user_id: userId, limit }),
    )
  },
  $apis.requireAuth(),
)
