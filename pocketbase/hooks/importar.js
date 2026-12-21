/// <reference path="../pb_data/types.d.ts" />
/**
 * IMPORTAÇÃO TEMPORÁRIA do índice de arquivos (será removida).
 *
 * POST /backend/v1/_importar/inventario  { lote: [ {pasta, categoria, qtd, exemplos, busca}, ... ] }
 *
 * A coleção não tem regra pública (é caminho de rede interna), então a carga
 * inicial não pode vir do navegador. Esta rota exige o segredo IMPORT_KEY, que
 * existe só durante a importação e é apagado depois.
 */
routerAdd('POST', '/backend/v1/_importar/inventario', (e) => {
  const esperado = $secrets.get('IMPORT_KEY')
  const recebido = String(e.request.header.get('X-Import-Key') || '')
  if (!esperado || recebido !== esperado) {
    return e.forbiddenError('Importação não autorizada.')
  }

  const body = e.requestInfo().body || {}
  const lote = body.lote
  if (!lote || !lote.length) {
    return e.badRequestError('Lote vazio.')
  }

  const collection = e.app.findCollectionByNameOrId('inventario_arquivos')
  let gravados = 0
  for (let i = 0; i < lote.length; i++) {
    const item = lote[i]
    const record = new Record(collection)
    record.set('pasta', String(item.pasta || ''))
    record.set('categoria', String(item.categoria || ''))
    record.set('qtd', Number(item.qtd || 0))
    record.set('exemplos', String(item.exemplos || ''))
    record.set('busca', String(item.busca || ''))
    e.app.save(record)
    gravados++
  }
  return e.json(200, { gravados: gravados })
})
