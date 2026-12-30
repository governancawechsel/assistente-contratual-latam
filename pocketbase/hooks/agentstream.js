/// <reference path="../pb_data/types.d.ts" />
/**
 * KEEP-ALIVE do stream do agente.
 *
 * O PROBLEMA (30/12): a tela ficava azul e vazia ao enviar a consulta. Medido em
 * produção: o modelo leva de 4s a 39s para emitir o PRIMEIRO token, dependendo
 * da pergunta, e o proxy corta a conexão em ~15s sem tráfego. O navegador
 * recebia "TypeError: Failed to read response body" e a resposta se perdia.
 *
 * O QUE NÃO FUNCIONOU: escrever um comentário SSE com $response.write +
 * $response.flush ANTES de chamar $response.stream(e, iter). O fetch devolvia
 * 200, mas `await res.text()` falhava — dois donos do mesmo corpo de resposta.
 *
 * A SOLUÇÃO: conduzir o iterador do agente À MÃO, num laço, escrevendo e
 * flushando cada pedaço. O primeiro byte sai imediatamente (comentário SSE, que
 * o cliente ignora) e a conexão nunca fica muda enquanto o modelo pensa.
 *
 * IMPORTANTE SOBRE OS BYTES: o iterador do runtime entrega `Uint8Array`, não
 * texto. Escrever `JSON.stringify(bytes)` produzia `{"0":101,"1":118,...}` e o
 * navegador exibia lixo em vez da resposta. `$response.write` aceita
 * `Uint8Array` diretamente — então passamos o pedaço como veio, sem converter.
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

    // Primeiro byte IMEDIATO: comentário SSE, ignorado pelo cliente. A partir
    // daqui o proxy vê tráfego e para de contar o tempo de silêncio.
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

    // Conduz o iterador à mão. Cada pedaço é escrito como veio (bytes ou texto)
    // e flushado na hora — nenhum bloqueio longo sem bytes na conexão.
    for (let passo = 0; passo < 100000; passo++) {
      let item
      try {
        item = iter.next()
      } catch (err) {
        break
      }
      if (!item || item.done) break
      const v = item.value
      if (v === null || v === undefined) continue
      try {
        // Uint8Array (o caso normal): repassa os bytes crus, sem decodificar.
        if (typeof v === 'object' && typeof v.length === 'number' && typeof v !== 'string') {
          $response.write(e, v)
        } else {
          $response.write(e, String(v))
        }
        $response.flush(e)
      } catch (errWrite) {
        break
      }
    }

    return
  },
  $apis.requireAuth(),
)
