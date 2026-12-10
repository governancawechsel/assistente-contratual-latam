/// <reference path="../pb_data/types.d.ts" />
// Diagnóstico: descobre as coleções internas do runtime de agentes lançando um
// erro que aparece no resultado do apply_changes.
migrate(
  (app) => {
    const todas = app.findAllCollections()
    const nomes = []
    for (let i = 0; i < todas.length; i++) {
      nomes.push(todas[i].name)
    }
    throw new Error('COLECOES_DIAG::' + nomes.join(','))
  },
  () => {},
)
