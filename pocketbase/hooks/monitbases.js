/// <reference path="../pb_data/types.d.ts" />
/**
 * CONFERÊNCIA TEMPORÁRIA (será removida): quais bases estão na carga do
 * monitoramento e com que volume. Serve para o dono auditar o que o agente usa
 * quando responde sobre ordens de serviço.
 */
routerAdd('GET', '/backend/v1/monitoramento/bases', (e) => {
  const esperado = String($secrets.get('MONITORAMENTO_SYNC_KEY') || '')
  if (String(e.request.header.get('X-Sync-Key') || '') !== esperado) {
    return e.forbiddenError('Não autorizado.')
  }

  const todos = e.app.findAllRecords('monitoramento_os')
  const mapa = {}
  for (let i = 0; i < todos.length; i++) {
    const r = todos[i]
    const b = String(r.getString('base') || '').trim() || '(sem base)'
    if (!mapa[b])
      mapa[b] = { base: b, abertas: 0, urgentes: 0, atencao: 0, ok: 0, fora: 0, vencidas: 0 }
    const d = mapa[b]
    d.abertas++
    const m = String(r.getString('monitoramento') || '')
    if (m === 'Urgente') d.urgentes++
    else if (m === 'Atenção') d.atencao++
    else if (m === 'OK') d.ok++
    if (String(r.getString('sla') || '') === 'Fora do prazo') d.fora++
    if (r.getInt('dias_prazo') < 0) d.vencidas++
  }

  const lista = []
  for (const k in mapa) lista.push(mapa[k])
  lista.sort(function (a, b) {
    return b.abertas - a.abertas
  })

  // Data da carga: vem do resumo gravado na última sincronização.
  let atualizado = ''
  try {
    const rec = e.app.findRecordsByFilter(
      'fontes_estruturadas',
      'tipo = "monitoramento_resumo"',
      '',
      1,
      0,
    )
    if (rec.length > 0) {
      const txt = String(rec[0].getString('conteudo') || '')
      const m = txt.match(/dados de ([0-9]{2}\/[0-9]{2}\/[0-9]{4} [0-9]{2}:[0-9]{2})/)
      if (m) atualizado = m[1]
    }
  } catch (err) {}

  return e.json(200, {
    total_os: todos.length,
    bases: lista.length,
    atualizado: atualizado,
    lista: lista,
  })
})
