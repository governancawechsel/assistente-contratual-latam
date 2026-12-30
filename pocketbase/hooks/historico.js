/// <reference path="../pb_data/types.d.ts" />
/**
 * GET /backend/v1/agent/historico — devolve os últimos turnos de uma conversa
 * do runtime do agente (mensagens do usuário e do assistente).
 *
 * POR QUE EXISTE (30/12): quando o proxy corta a conexão no meio do stream, o
 * navegador perde o corpo da resposta — mas o servidor TERMINA de gerar o turno
 * e grava o resultado nas tabelas internas do agente. Sem esta rota, a tela não
 * tinha como buscar o que já estava salvo e mostrava um erro, obrigando a
 * pessoa a perguntar de novo (e pagando outra rodada de modelo).
 *
 * Com ela, `sendAgentMessage` recupera a resposta e a apresenta normalmente.
 *
 * Só o dono da conversa lê: o `user_id` vem do token, nunca da query.
 */
routerAdd(
  'GET',
  '/backend/v1/agent/historico',
  (e) => {
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Faça login para ver o histórico.')

    const query = e.requestInfo().query || {}
    const conversationId = String(query.conversation_id || '').trim()
    if (!conversationId) return e.badRequestError('Informe a conversa.')
    const limiteBruto = parseInt(query.limit || '6', 10)
    const limite = Math.min(Math.max(Number.isNaN(limiteBruto) ? 6 : limiteBruto, 1), 20)

    try {
      const msgs = $ai
        .agent('assistente-contratual')
        .listMessages({ conversation_id: conversationId, user_id: userId, limit: limite })

      const saida = []
      for (let i = 0; i < msgs.length; i++) {
        const m = msgs[i]
        if (!m) continue
        saida.push({
          role: String(m.role || ''),
          content: String(m.content || ''),
          created: String(m.created || ''),
        })
      }
      return e.json(200, { messages: saida })
    } catch (err) {
      $app.logger().error('historico: falha', 'erro', String(err))
      return e.json(502, { error: 'Não foi possível ler o histórico do assistente.' })
    }
  },
  $apis.requireAuth(),
)
