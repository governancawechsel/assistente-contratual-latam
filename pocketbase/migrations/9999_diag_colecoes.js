/// <reference path="../pb_data/types.d.ts" />
/**
 * Migration temporária de diagnóstico: lista as coleções internas do runtime de
 * agentes, para permitir apagar fontes de memória pelo título em vez de
 * reembutir o texto inteiro.
 */
migrate(
  (app) => {
    const todas = app.findAllCollections()
    const nomes = []
    for (let i = 0; i < todas.length; i++) {
      nomes.push(todas[i].name)
    }
    console.log('COLECOES: ' + nomes.join(','))

    const alvo = []
    for (let i = 0; i < nomes.length; i++) {
      if (nomes[i].indexOf('agent') >= 0 || nomes[i].indexOf('memory') >= 0) {
        alvo.push(nomes[i])
      }
    }
    console.log('COLECOES_AGENTE: ' + alvo.join(','))

    for (let i = 0; i < alvo.length; i++) {
      try {
        const col = app.findCollectionByNameOrId(alvo[i])
        const campos = []
        for (let j = 0; j < col.fields.length; j++) {
          campos.push(col.fields[j].name)
        }
        console.log('CAMPOS ' + alvo[i] + ': ' + campos.join(','))
      } catch (e) {
        console.log('ERRO ' + alvo[i] + ': ' + e)
      }
    }
  },
  () => {},
)
