/// <reference path="../pb_data/types.d.ts" />
/**
 * Sincronização do monitoramento LATAM.
 *
 * POST /backend/v1/monitoramento/sincronizar
 *   Header: X-Sync-Key: <MONITORAMENTO_SYNC_KEY>
 *   Corpo: { resumo: "...", os: [ {...}, ... ], atualizado: "dd/mm/aaaa hh:mm" }
 *
 * POR QUE ESTA ROTA EXISTE: a planilha Base_Monitoramento vive no SharePoint e
 * o pod do Skip não tem credencial da Microsoft (SKIP_CONNECTORS_URL/TOKEN
 * chegam vazios — conferido). Quem tem a conexão é a sessão do assistente, que
 * baixa o arquivo, calcula os blocos e manda aqui. A rota só grava: substitui a
 * carga anterior inteira (delete + insert), para a base do agente refletir
 * sempre o último estado — ordem fechada sai, ordem nova entra.
 *
 * SEGREDO: MONITORAMENTO_SYNC_KEY, criado na configuração da integração e
 * rotacionável sem mexer no código.
 */
routerAdd('POST', '/backend/v1/monitoramento/sincronizar', (e) => {
  const esperado = String($secrets.get('MONITORAMENTO_SYNC_KEY') || '')
  const recebido = String(e.request.header.get('X-Sync-Key') || '')
  if (!esperado || recebido !== esperado) {
    return e.forbiddenError('Sincronização não autorizada.')
  }

  const body = e.requestInfo().body || {}
  const resumo = String(body.resumo || '')
  const atualizado = String(body.atualizado || '')
  const os = body.os || []
  if (!resumo || !os.length) {
    return e.badRequestError('Carga vazia: informe resumo e a lista de OS.')
  }

  // 1) Substitui a carga anterior. A base é sempre o retrato mais recente.
  let apagados = 0
  try {
    const antigos = e.app.findRecordsByFilter('monitoramento_os', 'fonte != ""', '', 5000, 0)
    for (let i = 0; i < antigos.length; i++) {
      e.app.delete(antigos[i])
      apagados++
    }
  } catch (errLimpa) {
    $app.logger().error('monitoramento: falha ao limpar carga anterior', 'erro', String(errLimpa))
  }

  // 2) Grava as OS abertas.
  const collection = e.app.findCollectionByNameOrId('monitoramento_os')
  let gravados = 0
  let erro = ''
  for (let i = 0; i < os.length; i++) {
    const item = os[i]
    try {
      const record = new Record(collection)
      record.set('os', String(item.os || ''))
      record.set('base', String(item.base || ''))
      record.set('monitoramento', String(item.monitoramento || ''))
      record.set('sla', String(item.sla || ''))
      record.set('dias_prazo', Number(item.dias_prazo || 0))
      record.set('abertura', String(item.abertura || ''))
      record.set('data_max', String(item.data_max || ''))
      record.set('classificacao', String(item.classificacao || ''))
      record.set('situacao_orcamento', String(item.situacao_orcamento || ''))
      record.set('orcamentista', String(item.orcamentista || ''))
      record.set('observacao', String(item.observacao || ''))
      record.set('fonte', 'monitoramento')
      e.app.save(record)
      gravados++
    } catch (errItem) {
      if (!erro) erro = 'item ' + i + ': ' + String(errItem).slice(0, 150)
    }
  }

  // 3) Guarda o resumo do dia em fontes_estruturadas (o hook o injeta).
  try {
    const col = e.app.findCollectionByNameOrId('fontes_estruturadas')
    try {
      const velhos = e.app.findRecordsByFilter(
        'fontes_estruturadas',
        'tipo = "monitoramento_resumo"',
        '',
        10,
        0,
      )
      for (let k = 0; k < velhos.length; k++) e.app.delete(velhos[k])
    } catch (errV) {}

    const reg = new Record(col)
    reg.set('tipo', 'monitoramento_resumo')
    reg.set('titulo', 'Monitoramento LATAM — resumo do dia')
    reg.set(
      'gatilhos',
      'monitoramento,ordem de servico,os aberta,corretiva aberta,atencao,urgente,fora do prazo,sla,painel,indicador',
    )
    reg.set('conteudo', resumo)
    e.app.save(reg)
  } catch (errResumo) {
    $app.logger().error('monitoramento: falha ao gravar resumo', 'erro', String(errResumo))
  }

  return e.json(200, {
    ok: true,
    apagados: apagados,
    gravados: gravados,
    erro: erro,
    atualizado: atualizado,
  })
})

/** Conferência do que está carregado (quantas OS, por base). */
routerAdd('GET', '/backend/v1/monitoramento/status', (e) => {
  const esperado = String($secrets.get('MONITORAMENTO_SYNC_KEY') || '')
  if (String(e.request.header.get('X-Sync-Key') || '') !== esperado) {
    return e.forbiddenError('Não autorizado.')
  }
  const todos = e.app.findAllRecords('monitoramento_os')
  return e.json(200, { total: todos.length })
})
