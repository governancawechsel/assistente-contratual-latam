/// <reference path="../pb_data/types.d.ts" />
/**
 * 0054 — `leitura` passa a caber 900 caracteres.
 *
 * A coluna `leitura` carrega a explicação do cálculo (numerador, denominador e a
 * ressalva do mês em curso). Com a ressalva de dezembro ela passou de 500 e 3
 * linhas foram rejeitadas na carga — o campo curto cortava justamente a parte
 * que explica o número.
 */
migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('indicadores_sla')
    const campo = col.fields.getByName('leitura')
    if (!campo) return
    campo.max = 900
    app.save(col)
  },
  (app) => {
    try {
      const col = app.findCollectionByNameOrId('indicadores_sla')
      const campo = col.fields.getByName('leitura')
      if (campo) {
        campo.max = 500
        app.save(col)
      }
    } catch (err) {}
  },
)
