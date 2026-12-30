/// <reference path="../pb_data/types.d.ts" />
/**
 * 0056 — Tira as ferramentas do agente: o dado já vem no bloco.
 *
 * POR QUE: em 30/12 a primeira consulta passou a estourar em ~15s e a pessoa via
 * tela vazia ("Failed to read response body"). Medido no próprio runtime:
 *
 *   - agente sem tool-calling, 1 iteração ........ 2,0 s
 *   - pergunta que aciona uma ferramenta ......... 25,0 s
 *
 * Cada ferramenta é uma rodada extra do modelo: ele pensa, pede o dado, recebe e
 * pensa de novo. Com `indicadores_sla` e `monitoramento_os` expostas, perguntas
 * como "como estão os indicadores do contrato?" pagavam 2 a 3 rodadas — e a
 * soma passava do corte de 15 s do proxy.
 *
 * O que se perde: nada em conteúdo. O hook já injeta os indicadores (globais, por
 * base e por mês) e as OS abertas no texto da mensagem, e ele é MAIS completo que
 * a ferramenta: vem pronto, sem o modelo precisar decidir o que consultar.
 *
 * Se um dia for preciso devolver as ferramentas, meça antes: cada uma custa uma
 * rodada de modelo.
 */
migrate(
  (app) => {
    try {
      $ai.agents.deleteTools(app, 'assistente-contratual', ['indicadores_sla', 'monitoramento_os'])
    } catch (err) {}
  },
  (app) => {
    try {
      $ai.agents.putTools(app, 'assistente-contratual', [
        { collection: 'indicadores_sla', perms: { list: true, read: true }, actAs: 'admin' },
        { collection: 'monitoramento_os', perms: { list: true, read: true }, actAs: 'admin' },
      ])
    } catch (err) {}
  },
)
