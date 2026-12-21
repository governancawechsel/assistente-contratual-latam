/// <reference path="../pb_data/types.d.ts" />
/**
 * IMPORTAÇÃO TEMPORÁRIA do índice de arquivos (será removida).
 *
 * POST /backend/v1/_importar/inventario  { lote: [ {pasta, qtd, exemplos, busca}, ... ] }
 * DELETE /backend/v1/_importar/inventario  — limpa a coleção (recarga do zero)
 * GET  /backend/v1/_importar/inventario  — conta o que está gravado
 *
 * A coleção não tem regra pública (é caminho de rede interna da Wechsel), então
 * a carga inicial não pode vir do navegador. A rota exige o segredo IMPORT_KEY,
 * que existe só durante a importação e é apagado depois.
 *
 * A categoria é o primeiro segmento da pasta ("PREVENTIVAS\2023\..." →
 * "PREVENTIVAS"); não vem no lote porque é derivável.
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
  let erro = ''
  for (let i = 0; i < lote.length; i++) {
    const item = lote[i]
    try {
      const pasta = String(item.pasta || '')
      const record = new Record(collection)
      record.set('pasta', pasta)
      record.set('categoria', pasta.split('\\')[0] || '')
      record.set('qtd', Number(item.qtd || 0))
      record.set('exemplos', String(item.exemplos || ''))
      record.set('busca', String(item.busca || ''))
      e.app.save(record)
      gravados++
    } catch (errItem) {
      if (!erro) erro = 'item ' + i + ': ' + String(errItem).slice(0, 150)
    }
  }
  return e.json(200, { gravados: gravados, erro: erro })
})

/** Contagem do que está na coleção (conferência da carga). */
routerAdd('GET', '/backend/v1/_importar/inventario', (e) => {
  const esperado = $secrets.get('IMPORT_KEY')
  if (String(e.request.header.get('X-Import-Key') || '') !== esperado) {
    return e.forbiddenError('Não autorizado.')
  }
  const todos = e.app.findAllRecords('inventario_arquivos')
  return e.json(200, { total: todos.length })
})

/** Limpa a coleção — usado quando a carga precisa recomeçar do zero. */
routerAdd('DELETE', '/backend/v1/_importar/inventario', (e) => {
  const esperado = $secrets.get('IMPORT_KEY')
  if (String(e.request.header.get('X-Import-Key') || '') !== esperado) {
    return e.forbiddenError('Não autorizado.')
  }
  const todos = e.app.findAllRecords('inventario_arquivos')
  for (let i = 0; i < todos.length; i++) {
    e.app.delete(todos[i])
  }
  return e.json(200, { apagados: todos.length })
})
