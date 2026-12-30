/// <reference path="../pb_data/types.d.ts" />
/**
 * 0059 — Troca o tier do agente de `reasoning` para `fast` (a cura da tela azul).
 *
 * O DIAGNÓSTICO FINAL (30/12, medido em produção):
 *
 * O agente estava configurado no tier **`reasoning`**. Segundo o guia do próprio
 * Skip Cloud, esse tier é um "heavier model with a thinking budget" e serve
 * "only when the task needs multi-step planning or code reasoning". É ou seja:
 * o modelo GASTA TEMPO PENSANDO antes de emitir a primeira palavra.
 *
 * Medido com curl contra o backend interno, na mesma pergunta:
 *   - "oi"                             →  4,3s até o 1º byte
 *   - "O que é PMOC?"                  →  8,1s
 *   - "quais bases ficam em MG?"       → 15,9s
 *   - "qual o SLA emergencial?"        → 18,1s / 14,3s / 26,8s (3 tentativas)
 *   - "como estão os indicadores?"     → 39,1s
 *
 * E o proxy corta a conexão em ~15s sem tráfego. Quando a pergunta passava
 * disso, o navegador recebia `TypeError: Failed to read response body`, o app
 * mostrava o aviso de erro e a resposta — que o servidor terminou de gerar e
 * gravou no banco — nunca aparecia na tela. Era isso que o dono descreveu como
 * "a tela fica azul e travada, mas a requisição é respondida".
 *
 * POR QUE `fast` É O TIER CERTO AQUI: este agente responde consultas sobre o
 * contrato — busca na memória, leitura de anexo, cadastro de base, indicador.
 * Não é raciocínio multi-etapa nem geração de código. O guia diz que `fast` é o
 * padrão para "almost all chat / summarisation / classification". Todo o
 * raciocínio analítico que a seção 21 do prompt pede vem das REGRAS escritas no
 * prompt e dos dados já injetados no bloco — não depende do tier.
 *
 * NÃO USAR `$ai.agents.define` AQUI. O `define` recria o agente e APAGA a
 * memória (16 fontes indexadas). O caminho correto é carregar o registro e
 * salvar só o campo `tier`.
 */
migrate(
  (app) => {
    const agente = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
    if (!agente) {
      app.logger().warn('0059: agente assistente-contratual não encontrado')
      return
    }
    const anterior = agente.getString('tier')
    if (anterior === 'fast') {
      app.logger().info('0059: agente já está em fast, nada a fazer')
      return
    }
    agente.set('tier', 'fast')
    app.save(agente)
    app.logger().info('0059: tier alterado', 'de', anterior || '(vazio)', 'para', 'fast')
  },
  (app) => {
    // Reverter devolve o comportamento antigo (lento), útil só para comparação.
    try {
      const agente = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
      if (agente) {
        agente.set('tier', 'reasoning')
        app.save(agente)
        app.logger().info('0059 revertida: tier de volta para reasoning')
      }
    } catch (err) {
      app.logger().error('0059: falha ao reverter', 'erro', String(err))
    }
  },
)
