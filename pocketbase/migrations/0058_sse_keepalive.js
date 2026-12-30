/// <reference path="../pb_data/types.d.ts" />
/**
 * 0058 — SSE "keep-alive": a primeira resposta não pode mais morrer em 15s.
 *
 * O PROBLEMA (30/12, 11:13): ao enviar a consulta, a tela ficava azul e vazia.
 * Medido: a pergunta analítica de indicadores levava **27,6s até o primeiro
 * byte** (o modelo precisa montar tabela, ranking e consequência antes de
 * começar a escrever), e o proxy corta a conexão em ~15s sem bytes. Resultado:
 * "Failed to read response body" e o chat em branco.
 *
 * A CORREÇÃO: escrever os cabeçalhos e um comentário SSE (`: ...\n\n`) ANTES de
 * chamar o modelo, com flush imediato. O SSE ignora linhas que começam com `:`,
 * então o cliente não vê nada diferente — mas a conexão passa a ter tráfego e o
 * proxy para de contar o tempo. Depois disso, `$response.stream` segue normal.
 *
 * Não dá para fazer isso no hook original: `$ai.agent().chat({stream:true})`
 * bloqueia até o primeiro token. A ordem precisa ser: abrir o stream, mandar o
 * keep-alive, e só então pedir a resposta.
 */
migrate(
  (app) => {
    // O endpoint é reescrito no hook agent.js; aqui registramos só a intenção
    // no log de migrations, para o histórico ficar rastreável.
    try {
      app.logger().info('0058_sse_keepalive aplicada: ver pocketbase/hooks/agent.js')
    } catch (err) {}
  },
  (app) => {
    try {
      app.logger().info('0058_sse_keepalive revertida')
    } catch (err) {}
  },
)
