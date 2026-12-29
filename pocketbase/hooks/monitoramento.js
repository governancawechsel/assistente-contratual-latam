/// <reference path="../pb_data/types.d.ts" />
/**
 * Sincronização do monitoramento LATAM.
 *
 * POST /backend/v1/monitoramento/sincronizar
 *   Header: X-Sync-Key: <MONITORAMENTO_SYNC_KEY>
 *   Corpo: {
 *     resumo: "...",                       // resumo do dia (hook injeta)
 *     os: [ {...}, ... ],                  // OS corretivas abertas
 *     indicadores: [ {...}, ... ],         // indicadores contratuais calculados
 *     atualizado: "dd/mm/aaaa hh:mm",      // data da planilha, não a do processamento
 *   }
 *
 * POR QUE ESTA ROTA EXISTE: as planilhas de monitoramento vivem no SharePoint e
 * o pod do Skip não tem credencial da Microsoft (SKIP_CONNECTORS_URL/TOKEN
 * chegam vazios — conferido). Quem tem a conexão é a sessão do assistente, que
 * baixa os arquivos, calcula os indicadores e manda aqui. A rota SÓ GRAVA:
 * substitui a carga anterior inteira (delete + insert), para a base do agente
 * refletir sempre o último estado.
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
  const indicadores = body.indicadores || []
  if (!resumo || !os.length) {
    return e.badRequestError('Carga vazia: informe resumo e a lista de OS.')
  }

  let erro = ''

  // 0) Indicadores contratuais (Anexo 02). O cálculo vem de
  // scripts/gera_indicadores.py, que aplica a fórmula do contrato com
  // numerador e denominador explícitos. Interpretar é trabalho do agente.
  let indicadoresGravados = 0
  if (indicadores.length) {
    try {
      const velhosInd = e.app.findRecordsByFilter('indicadores_sla', 'fonte != ""', '', 6000, 0)
      for (let i = 0; i < velhosInd.length; i++) e.app.delete(velhosInd[i])
    } catch (errLimpaInd) {
      $app.logger().error('monitoramento: falha ao limpar indicadores', 'erro', String(errLimpaInd))
    }
    try {
      const colInd = e.app.findCollectionByNameOrId('indicadores_sla')
      for (let i = 0; i < indicadores.length; i++) {
        const it = indicadores[i]
        try {
          const rec = new Record(colInd)
          rec.set('indicador', String(it.indicador || ''))
          rec.set('escopo', String(it.escopo || ''))
          rec.set('base', String(it.base || ''))
          rec.set('periodo', String(it.periodo || ''))
          rec.set('numerador', Number(it.numerador || 0))
          rec.set('denominador', Number(it.denominador || 0))
          rec.set('valor', Number(it.valor || 0))
          rec.set('meta', Number(it.meta || 0))
          rec.set('situacao', String(it.situacao || ''))
          rec.set('leitura', String(it.leitura || ''))
          rec.set('data_dado', atualizado)
          rec.set('fonte', 'monitoramento')
          e.app.save(rec)
          indicadoresGravados++
        } catch (errInd) {
          if (!erro) erro = 'indicador ' + i + ': ' + String(errInd).slice(0, 120)
        }
      }
    } catch (errColInd) {
      $app.logger().error('monitoramento: coleção de indicadores', 'erro', String(errColInd))
    }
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
    reg.set('gatilhos', 'monitoramento,ordem de servico,os aberta,corretiva aberta')
    reg.set('conteudo', resumo)
    e.app.save(reg)
  } catch (errResumo) {
    $app.logger().error('monitoramento: falha ao gravar resumo', 'erro', String(errResumo))
  }

  return e.json(200, {
    ok: true,
    apagados: apagados,
    gravados: gravados,
    indicadores: indicadoresGravados,
    erro: erro,
    atualizado: atualizado,
  })
})

/** Conferência do que está carregado (OS e indicadores). */
routerAdd('GET', '/backend/v1/monitoramento/status', (e) => {
  const esperado = String($secrets.get('MONITORAMENTO_SYNC_KEY') || '')
  if (String(e.request.header.get('X-Sync-Key') || '') !== esperado) {
    return e.forbiddenError('Não autorizado.')
  }
  const os = e.app.findAllRecords('monitoramento_os')
  let ind = 0
  try {
    ind = e.app.findAllRecords('indicadores_sla').length
  } catch (err) {}
  return e.json(200, { total: os.length, indicadores: ind })
})
