/**
 * 0035 — Fontes estruturadas: organograma e vínculos que o RAG não preserva.
 *
 * CAUSA RAIZ QUE ISTO FECHA
 * O organograma do contrato (págs. 24-25 e 46-47) é um DESENHO. O PDF usa fontes
 * com subset que parte as palavras ("Edu"+"ard"+"o"), o pdftotext devolve rótulo
 * e nome em linhas separadas, e o chunking da memória quebra o par cargo↔nome.
 * Perguntado "quem é o diretor contratual?", o agente respondeu que "não consta
 * de forma explícita" — quando consta: Eduardo Lima.
 *
 * Mesma classe do defeito das bases (tabela larga): o dado existe, mas chega
 * desmontado à camada que responde. A saída é a mesma: texto já montado por
 * linha, numa coleção, injetado inteiro quando o assunto aparece.
 *
 * A coleção é genérica (tipo + titulo + conteudo + gatilhos) para receber, sem
 * nova migration, qualquer outra fonte que precise do mesmo tratamento: fluxos
 * com raia de responsável, matriz RACI, tabela de periodicidade.
 */
migrate(
  (app) => {
    const colecao = new Collection({
      name: 'fontes_estruturadas',
      type: 'base',
      fields: [
        { name: 'tipo', type: 'text', required: true, max: 60 },
        { name: 'titulo', type: 'text', required: true, max: 200 },
        { name: 'conteudo', type: 'text', required: true, max: 200000 },
        { name: 'gatilhos', type: 'text', max: 500 },
      ],
      listRule: null,
      viewRule: null,
      createRule: null,
      updateRule: null,
      deleteRule: null,
    })
    app.save(colecao)

    const ORGANOGRAMA = [
      'ORGANOGRAMA DO CONTRATO WECHSEL x LATAM',
      'Fonte: proposta comercial e proposta técnica do contrato assinado (páginas 24-25 e 46-47).',
      'Este é o organograma vigente do projeto: define quem responde por cada frente.',
      '',
      'ESTRUTURA DIRETIVA E DE GESTÃO',
      '- Diretor Contratual — Eduardo Lima',
      '- Gestão Contratual — Rodrigo Santos',
      '- Coordenação / Coordenador Contratual — Laudelino Rodrigues',
      '- Supervisor Técnico — Felipe Chaves',
      '',
      'ESTRUTURA ADMINISTRATIVA (base Wechsel)',
      '- Administrativo NF - Geral — equipe administrativa sob a Gestão Contratual',
      '- Analista de Planejamento — equipe de planejamento',
      '- Orçamentista — equipe de orçamentos',
      '- Administrativo - Engeman — assistente administrativo do sistema Engeman',
      '',
      'COORDENAÇÃO POR REGIÃO',
      '- Bases NORTE: Coordenação — Laudelino Rodrigues; Supervisor Técnico — Felipe Chaves',
      '- Bases NORDESTE: Coordenador Contratual — Laudelino Rodrigues; Supervisão NORDESTE',
      '- Bases SUDESTE: Coordenador Contratual — Laudelino Rodrigues; Supervisão Sudeste',
      '',
      'BASE MRO (São Carlos/SP) — estrutura dedicada',
      '- Coordenador dedicado da base — Victor Rios',
      '- Supervisor de Manutenção (2 postos) — Emerson',
      '- Auxiliar Administrativo — Willian',
      '- Administrativo (Engeman) — Katia',
      '- Engenharia de Orçamento SP (Serviços/Obras) — Luana',
      '- Técnico de Edificações — Marlon',
      '- Assistente Técnico de Segurança — compartilhado com São Paulo',
      '',
      'COMO USAR ESTA FONTE',
      'Pergunta sobre "quem é o responsável / diretor / coordenador / supervisor de X"',
      'se responde por este organograma. Pergunta sobre "quem é o gestor da base X"',
      'se responde pelo cadastro de bases (campo gestor). São coisas diferentes: o',
      'gestor do cadastro é o gestor contratual da base; o organograma mostra a',
      'hierarquia de direção, coordenação e supervisão do projeto.',
    ].join('\n')

    const reg = new Record(colecao)
    reg.set('tipo', 'organograma')
    reg.set('titulo', 'Organograma do contrato Wechsel x LATAM')
    reg.set('conteudo', ORGANOGRAMA)
    reg.set(
      'gatilhos',
      'organograma,responsavel,responsavel por,quem responde,quem cuida,diretor,coordenador,coordenacao,supervisor,supervisao,gestao contratual,hierarquia,estrutura da equipe,quem e o,quem faz',
    )
    app.save(reg)
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('fontes_estruturadas'))
    } catch (err) {
      // coleção já ausente
    }
  },
)
