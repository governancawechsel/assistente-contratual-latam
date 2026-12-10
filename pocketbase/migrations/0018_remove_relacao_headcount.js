/// <reference path="../pb_data/types.d.ts" />
/**
 * Remove a fonte "Anexo 05 — Relação de bases por DO/IATA: porte, regime,
 * plantão, headcount e área".
 *
 * Ela é duplicata da lista de bases da LATAM (que fica) e trazia headcount e
 * área, dados que o dono pediu para não constar: sobre a base deve ficar só o
 * que é pertinente — tipo de equipe, classificação, referência geográfica.
 *
 * Aqui o registro é apagado pelo id (idempotente: se já não existir, é no-op),
 * em vez de depender do texto exato. As migrations 0017 e 0018 tentaram pelos
 * dois caminhos anteriores; esta é a que resolve.
 */
const COLECAO = '_agent_memory_sources'

const ID_FONTE = '4h4a7suqsu5x7cq'

const TITULO_ESPERADO = 'Anexo 05 — Relação de bases por DO/IATA'

migrate(
  (app) => {
    let rec = null
    try {
      rec = app.findRecordById(COLECAO, ID_FONTE)
    } catch (e) {
      rec = null
    }
    if (!rec) return

    // Trava de segurança: só apaga se o título for o da fonte duplicada.
    let titulo = ''
    try {
      const p = rec.get('payload')
      const obj = typeof p === 'string' ? JSON.parse(p) : p
      titulo = (obj && obj.title) || ''
    } catch (e) {
      titulo = ''
    }
    if (titulo.indexOf(TITULO_ESPERADO) !== 0) return

    app.delete(rec)
  },
  () => {},
)
