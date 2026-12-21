/// <reference path="../pb_data/types.d.ts" />
/**
 * IMPORTAÇÃO TEMPORÁRIA do índice de arquivos (será removida).
 */
routerAdd('POST', '/backend/v1/_importar/inventario', (e) => {
  const esperado = $secrets.get('IMPORT_KEY')
  const recebido = String(e.request.header.get('X-Import-Key') || '')
  if (!esperado || recebido !== esperado) {
    return e.forbiddenError('Importação não autorizada.')
  }

  const info = e.requestInfo()
  const body = info.body || {}
  const lote = body.lote
  if (!lote || !lote.length) {
    return e.badRequestError('Lote vazio.')
  }

  // Diagnóstico: o que realmente chegou no primeiro item.
  const item0 = lote[0]
  const chaves = []
  try {
    for (const k in item0) chaves.push(k)
  } catch (err) {
    chaves.push('for-in falhou: ' + String(err).slice(0, 60))
  }
  const bruto = JSON.stringify(item0)
  return e.json(200, {
    tipoLote: typeof lote,
    ehArray: Object.prototype.toString.call(lote),
    tamanho: lote.length,
    tipoItem: typeof item0,
    chaves: chaves,
    bruto: String(bruto).slice(0, 400),
    viaColchete: String(item0 && item0['pasta']),
  })
})
