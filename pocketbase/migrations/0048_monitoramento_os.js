/// <reference path="../pb_data/types.d.ts" />
/**
 * 0048 — Ordens de serviço abertas do monitoramento LATAM.
 *
 * O QUE É: uma linha por OS CORRETIVA ABERTA da planilha Base_Monitoramento
 * (biblioteca Governança LATAM / pasta Agente), atualizada diariamente.
 *
 * POR QUE UMA COLEÇÃO e não só um resumo no prompt: são ~630 ordens. O resumo
 * por base (2,6 KB) vai sempre que o assunto é monitoramento; a lista completa
 * só entra quando a pergunta pede uma base específica ("o que está aberto em
 * MRO"), filtrada por `base`. Despejar as 630 em toda conversa gastaria ~35 KB
 * de contexto por pergunta.
 *
 * POR QUE NÃO NO RAG: as abas têm 15 mil linhas e 39 colunas; o índice vetorial
 * embaralha linha ↔ coluna (mesma causa raiz das bases), e a resposta sairia com
 * o campo trocado. Aqui cada OS tem os campos nomeados.
 *
 * POR QUE `fonte` = 'monitoramento': a coleta é diária e substitui a anterior
 * (delete + insert). O campo permite apagar a carga antiga sem tocar em nada
 * mais.
 *
 * SEM DADO FINANCEIRO: a planilha não tem coluna de valor; este esquema também
 * não tem.
 */
migrate(
  (app) => {
    const collection = new Collection({
      name: 'monitoramento_os',
      type: 'base',
      listRule: null,
      viewRule: null,
      createRule: null,
      updateRule: null,
      deleteRule: null,
      fields: [
        { name: 'os', type: 'text', required: true, max: 40 },
        { name: 'base', type: 'text', max: 20 },
        { name: 'monitoramento', type: 'text', max: 30 },
        { name: 'sla', type: 'text', max: 30 },
        { name: 'dias_prazo', type: 'number', onlyInt: true },
        { name: 'abertura', type: 'text', max: 20 },
        { name: 'data_max', type: 'text', max: 20 },
        { name: 'classificacao', type: 'text', max: 60 },
        { name: 'situacao_orcamento', type: 'text', max: 60 },
        { name: 'orcamentista', type: 'text', max: 80 },
        { name: 'observacao', type: 'text', max: 300 },
        { name: 'fonte', type: 'text', max: 40 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_monitoramento_os_base ON monitoramento_os (base)',
        'CREATE INDEX idx_monitoramento_os_fonte ON monitoramento_os (fonte)',
      ],
    })
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('monitoramento_os')
    app.delete(collection)
  },
)
