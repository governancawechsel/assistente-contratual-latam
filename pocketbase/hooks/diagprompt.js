/// <reference path="../pb_data/types.d.ts" />
/**
 * DIAGNÓSTICO TEMPORÁRIO — mede o custo de montar o prompt do agente.
 *
 * POR QUE EXISTE: o envio da primeira consulta passou a estourar em ~15s e o
 * cliente recebe "Failed to read response body". O hook faz várias consultas ao
 * banco ANTES de abrir o stream; se a soma passar do timeout do proxy, a resposta
 * morre. Esta rota diz, com número, qual bloco custa caro — sem chutar.
 *
 * GET /backend/v1/_diag/prompt?q=<pergunta>
 * Devolve o tamanho em caracteres e o tempo de cada bloco.
 */
routerAdd(
  'GET',
  '/backend/v1/_diag/prompt',
  (e) => {
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Faça login.')

    const q = String(e.requestInfo().query?.q || 'indicadores do contrato').trim()
    const out = { pergunta: q, blocos: [], totalChars: 0, totalMs: 0 }
    const t0 = Date.now()

    const medir = (nome, fn) => {
      const ini = Date.now()
      let txt = ''
      let erro = ''
      try {
        txt = String(fn() || '')
      } catch (err) {
        erro = String(err).slice(0, 200)
      }
      const ms = Date.now() - ini
      out.blocos.push({ nome: nome, chars: txt.length, ms: ms, erro: erro })
      out.totalChars += txt.length
      return txt
    }

    const chv = q
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()

    // 1) Resumo do monitoramento + siglas (o hook carrega 2.000 OS só para isso)
    medir('monitoramento_resumo', function () {
      const r = $app.findRecordsByFilter(
        'fontes_estruturadas',
        'tipo = "monitoramento_resumo"',
        '',
        1,
        0,
      )
      return r.length ? r[0].getString('conteudo') : ''
    })
    medir('monitoramento_siglas(2000 OS)', function () {
      const amostra = $app.findRecordsByFilter('monitoramento_os', 'fonte != ""', '', 2000, 0)
      const siglas = []
      for (let i = 0; i < amostra.length; i++) {
        const b = String(amostra[i].getString('base') || '')
          .trim()
          .toUpperCase()
        if (b && siglas.indexOf(b) < 0) siglas.push(b)
      }
      return siglas.join(',')
    })

    // 2) Indicadores: globais, por base (800) e por mês (200)
    let blocoInd = medir('indicadores_globais', function () {
      const g = $app.findRecordsByFilter(
        'indicadores_sla',
        'escopo = "global" && periodo = "acumulado"',
        'indicador',
        10,
        0,
      )
      return g
        .map(function (r) {
          return r.getString('indicador') + '=' + r.getFloat('valor').toFixed(2)
        })
        .join('|')
    })

    let porBaseTxt = ''
    medir('indicadores_por_base(800)', function () {
      const pb = $app.findRecordsByFilter(
        'indicadores_sla',
        'escopo = "base" && periodo = "acumulado"',
        'indicador,base',
        800,
        0,
      )
      const porInd = {}
      for (let i = 0; i < pb.length; i++) {
        const r = pb[i]
        const ind = r.getString('indicador')
        if (!porInd[ind]) porInd[ind] = []
        porInd[ind].push(r.getString('base') + '=' + r.getFloat('valor').toFixed(1))
      }
      const ks = Object.keys(porInd)
      for (let i = 0; i < ks.length; i++) porBaseTxt += ks[i] + ': ' + porInd[ks[i]].join(', ')
      return porBaseTxt
    })

    medir('indicadores_por_mes(200)', function () {
      const pm = $app.findRecordsByFilter(
        'indicadores_sla',
        'escopo = "global" && periodo != "acumulado"',
        'indicador,periodo',
        200,
        0,
      )
      return pm.length + ' registros'
    })

    // 3) Bases (lê as duas listas inteiras)
    medir('bases_texto', function () {
      const docs = $app.findRecordsByFilter('bases_texto', '', '', 10, 0)
      let t = ''
      for (let i = 0; i < docs.length; i++) t += docs[i].getString('conteudo')
      return t
    })

    // 4) Fontes estruturadas + inventário
    medir('fontes_estruturadas', function () {
      const f = $app.findRecordsByFilter('fontes_estruturadas', '', 'tipo', 30, 0)
      let t = ''
      for (let i = 0; i < f.length; i++) t += f[i].getString('conteudo')
      return t
    })
    medir('inventario_mapa', function () {
      const m = $app.findRecordsByFilter(
        'fontes_estruturadas',
        'tipo = "inventario_mapa"',
        '',
        1,
        0,
      )
      return m.length ? m[0].getString('conteudo') : ''
    })

    // 5) Manifesto da memória
    medir('manifesto_memoria', function () {
      const fontes = $app.findRecordsByFilter('_agent_memory_sources', '', '-created', 60, 0)
      return fontes.length + ' fontes'
    })

    // 6) Contexto da conversa (chama o runtime do agente)
    medir('contexto_conversas', function () {
      const c = $ai.agent('assistente-contratual').listConversations({ user_id: userId, limit: 8 })
      return c.length + ' conversas'
    })

    // Tamanho total aproximado do que iria no prompt
    out.tamanhoEstimadoPrompt =
      q.length +
      blocoInd.length +
      porBaseTxt.length +
      out.blocos.reduce(function (a, b) {
        return a + b.chars
      }, 0)

    out.totalMs = Date.now() - t0
    return e.json(200, out)
  },
  $apis.requireAuth(),
)
