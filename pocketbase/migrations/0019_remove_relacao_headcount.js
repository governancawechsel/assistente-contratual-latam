/// <reference path="../pb_data/types.d.ts" />
/**
 * Remove a fonte "Anexo 05 — Relação de bases por DO/IATA: porte, regime,
 * plantão, headcount e área" — duplicata da lista de bases da LATAM, que traz
 * headcount e área.
 *
 * O dono pediu que headcount, quantidade de preventivas e métricas do gênero
 * não constem da memória: sobre a base fica só o pertinente — tipo de equipe,
 * classificação, referência geográfica.
 *
 * Aqui o registro é apagado direto na coleção interna, pela chave do conteúdo
 * (payload_key = sha256 do texto), em vez de usar deleteMemories. É idempotente:
 * se a fonte já não existir, a busca volta vazia e nada acontece.
 */
const COLECAO = '_agent_memory_sources'

const CHAVE = '26f5aadfb4167d692b503d0b03fbd0f6d4120a9c5ad93aeac648963926e9d053'

migrate(
  (app) => {
    let achados = []
    try {
      achados = app.findRecordsByFilter(COLECAO, "payload_key = '" + CHAVE + "'", '', 0, 0)
    } catch (e) {
      achados = []
    }
    for (let i = 0; i < achados.length; i++) {
      app.delete(achados[i])
    }
  },
  () => {},
)
