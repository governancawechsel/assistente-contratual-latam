/// <reference path="../pb_data/types.d.ts" />
/**
 * KEEP-ALIVE do stream do agente — sem depender do $response.stream.
 *
 * O PROBLEMA (30/12): a tela ficava azul e vazia ao enviar a consulta. Medido:
 * o modelo leva de 4s a 39s para emitir o PRIMEIRO token (depende da pergunta),
 * e o proxy corta a conexão em ~15s sem tráfego. O navegador recebia
 * "TypeError: Failed to read response body" e a resposta se perdia.
 *
 * O QUE NÃO FUNCIONOU: escrever um comentário SSE com $response.write +
 * $response.flush antes de chamar $response.stream(e, iter). O fetch devolvia
 * 200, mas `await res.text()` falhava — a escrita manual antes do stream
 * deixa o corpo num estado que o PocketBase não fecha direito.
 *
 * A SOLUÇÃO: conduzir o iterador do agente À MÃO, dentro de um laço, e escrever
 * cada evento com $response.write + $response.flush. Assim o primeiro byte sai
 * imediatamente (um comentário SSE que o cliente ignora), a conexão nunca fica
 * 15s muda, e não há dois donos do mesmo corpo de resposta.
 *
 * SSE: linhas iniciadas por ':' são comentário e não chegam ao cliente.
 */
routerAdd(
  'POST',
  '/backend/v1/agent/chat-stream',
  (e) => {
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Faça login para conversar com o assistente.')
    const body = e.requestInfo().body || {}
    const message = typeof body.message === 'string' ? body.message.trim() : ''
    if (!message) return e.badRequestError('A mensagem não pode ficar vazia.')
    const conversationId =
      typeof body.conversation_id === 'string' && body.conversation_id.length > 0
        ? body.conversation_id
        : null

    const conv = $ai.agent('assistente-contratual').getOrCreateConversation({
      user_id: userId,
      id: conversationId,
    })

    e.response.header().set('Content-Type', 'text/event-stream')
    e.response.header().set('Cache-Control', 'no-cache')
    e.response.header().set('X-Conversation-Id', conv.id)

    // 1) Primeiro byte IMEDIATO: comentário SSE (ignorado pelo cliente).
    //    A partir daqui a conexão tem tráfego e o proxy para de contar o tempo.
    $response.write(e, ': aberto\n\n')
    $response.flush(e)

    let iter
    try {
      iter = $ai.agent('assistente-contratual').chat({
        user_id: userId,
        conversation_id: conv.id,
        message: message,
        stream: true,
      })
    } catch (err) {
      $response.write(e, 'event: error\ndata: {"message":"Falha ao abrir o assistente."}\n\n')
      $response.flush(e)
      return
    }

    // 2) Conduz o iterador à mão: cada evento é escrito e flushado na hora.
    //    Nenhum bloqueio longo sem bytes — o modelo pode pensar o quanto for.
    for (let passo = 0; passo < 100000; passo++) {
      let item
      try {
        item = iter.next()
      } catch (err) {
        break
      }
      if (!item || item.done) break
      const v = item.value
      let texto = ''
      if (typeof v === 'string') texto = v
      else if (v && typeof v === 'object') {
        // O iterador do runtime entrega o próprio frame SSE pronto; se vier
        // como objeto, serializamos no formato esperado pelo cliente.
        if (typeof v.content === 'string') {
          texto = 'event: chunk\ndata: ' + JSON.stringify({ content: v.content }) + '\n\n'
        } else {
          texto = 'data: ' + JSON.stringify(v) + '\n\n'
        }
      }
      if (texto) {
        $response.write(e, texto)
        $response.flush(e)
      }
    }

    return
  },
  $apis.requireAuth(),
)
