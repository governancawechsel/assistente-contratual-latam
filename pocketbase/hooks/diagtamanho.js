/// <reference path="../pb_data/types.d.ts" />
/**
 * DIAGNÓSTICO TEMPORÁRIO — devolve o prompt EXATO que iria para o modelo.
 *
 * POR QUE EXISTE: a resposta varia de 3s a 60s na mesma sessão, e o tamanho do
 * prompt é o único fator que acompanha essa variação. O log do hook não aparece
 * no painel, então esta rota expõe o texto montado com o tamanho de cada parte,
 * para achar o que está inflando.
 *
 * GET /backend/v1/_diag/tamanho?q=<pergunta>
 */
routerAdd(
  'GET',
  '/backend/v1/_diag/tamanho',
  (e) => {
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Faça login.')
    const q = String(e.requestInfo().query?.q || 'indicadores do contrato')

    const chv = q
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim()

    const pedeIndicador =
      /(indicador|indicadores|desempenho|performance|sla|nivel de servico|meta|multa|penaliz|contrato esta|como estamos|resultado|solucao|aging|satisfacao|preventiva|corretiva|prazo|aderencia|cumprimento|atingido|abaixo da meta)/i.test(
        chv + ' ',
      )

    const partes = { pergunta: q.length }
    let total = q.length

    // Bloco de indicadores, igual ao do hook
    if (pedeIndicador) {
      let t = 0
      const globais = $app.findRecordsByFilter(
        'indicadores_sla',
        'escopo = "global" && periodo = "acumulado"',
        'indicador',
        10,
        0,
      )
      t += globais.length * 90
      const porBase = $app.findRecordsByFilter(
        'indicadores_sla',
        'escopo = "base" && periodo = "acumulado"',
        'indicador,base',
        800,
        0,
      )
      // tamanho real do texto montado
      const porInd = {}
      for (let i = 0; i < porBase.length; i++) {
        const r = porBase[i]
        const ind = r.getString('indicador')
        if (!porInd[ind]) porInd[ind] = []
        porInd[ind].push(
          r.getString('base') +
            '=' +
            r.getFloat('valor').toFixed(1) +
            '% (' +
            r.getInt('numerador') +
            '/' +
            r.getInt('denominador') +
            ')',
        )
      }
      const ks = Object.keys(porInd)
      let txtBase = ''
      for (let i = 0; i < ks.length; i++)
        txtBase += ks[i].toUpperCase() + ': ' + porInd[ks[i]].join(', ') + '\n'
      const porMes = $app.findRecordsByFilter(
        'indicadores_sla',
        'escopo = "global" && periodo != "acumulado"',
        'indicador,periodo',
        200,
        0,
      )
      partes.indicadores_globais_estimado = t
      partes.indicadores_por_base_REAL = txtBase.length
      partes.indicadores_por_base_qtd = porBase.length
      partes.indicadores_por_mes_qtd = porMes.length
      total += txtBase.length + t
    }

    // Resumo do monitoramento (vai quando o assunto casa)
    const resumo = $app.findRecordsByFilter(
      'fontes_estruturadas',
      'tipo = "monitoramento_resumo"',
      '',
      1,
      0,
    )
    partes.resumo_monitoramento = resumo.length ? resumo[0].getString('conteudo').length : 0

    // Bases: só entram se a pergunta pedir
    const porPalavra =
      /(base|bases|aeroporto|aeroportos|iata|residente|volante|malha|onde fica|endereco|cadastro|ficha|dados da base|informac|informacao|planta|contato|quem responde|quem cuida|gestor da|qual o gestor)/i.test(
        chv + ' ',
      )
    partes.bases_entram = porPalavra
    if (porPalavra) {
      const docs = $app.findRecordsByFilter('bases_texto', '', '', 10, 0)
      let t = 0
      for (let i = 0; i < docs.length; i++) t += docs[i].getString('conteudo').length
      partes.bases = t
      total += t
    }

    // Fontes estruturadas: só quando pergunta de responsabilidade
    const pergResponsavel =
      /(respons|quem responde|quem cuida|quem faz|quem manda|quem e o|quem sao|a cargo de|encarreg|organograma|hierarquia|estrutura da equipe|estrutura do time|diret|coorden|cordenad|supervis|gestao contratual|gestor|lider|chef|reporta a|comanda)/i.test(
        chv + ' ',
      )
    partes.fontes_estruturadas_entram = pergResponsavel
    if (pergResponsavel) {
      const f = $app.findRecordsByFilter('fontes_estruturadas', '', 'tipo', 30, 0)
      let t = 0
      for (let i = 0; i < f.length; i++) t += f[i].getString('conteudo').length
      partes.fontes_estruturadas = t
      total += t
    }

    partes.TOTAL_estimado = total
    return e.json(200, partes)
  },
  $apis.requireAuth(),
)
