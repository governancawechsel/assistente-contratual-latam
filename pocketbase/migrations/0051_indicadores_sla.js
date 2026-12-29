/// <reference path="../pb_data/types.d.ts" />
/**
 * 0051 — Coleção `indicadores_sla`: os indicadores contratuais calculados.
 *
 * POR QUÊ: o agente precisa INTERPRETAR o desempenho do contrato (Anexo 02), não
 * repetir um resumo pronto. O cálculo (numerador, denominador, período, base) é
 * feito fora, a partir das planilhas brutas, e gravado aqui em linhas
 * consultáveis. A interpretação fica com o agente, que filtra por base e por
 * mês, compara com a meta, ranqueia e explica a consequência contratual.
 *
 * UMA LINHA POR (indicador, escopo, base, período). Escopos:
 *   global → contrato inteiro; base → uma sigla. Período: "acumulado" ou
 *   "aaaa-mm" (mês de referência do indicador).
 *
 * Guarda numerador e denominador, não só o percentual: sem eles o agente não
 * consegue explicar de onde veio o número nem recalcular recortes.
 */
migrate(
  (app) => {
    const collection = new Collection({
      name: 'indicadores_sla',
      type: 'base',
      fields: [
        { name: 'indicador', type: 'text', required: true, max: 30 },
        { name: 'escopo', type: 'text', required: true, max: 20 },
        { name: 'base', type: 'text', max: 20 },
        { name: 'periodo', type: 'text', required: true, max: 20 },
        { name: 'numerador', type: 'number', onlyInt: true },
        { name: 'denominador', type: 'number', onlyInt: true },
        { name: 'valor', type: 'number' },
        { name: 'meta', type: 'number' },
        { name: 'situacao', type: 'text', max: 20 },
        { name: 'leitura', type: 'text', max: 500 },
        { name: 'data_dado', type: 'text', max: 20 },
        { name: 'fonte', type: 'text', max: 40 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      // Leitura aberta no servidor: o agente consulta com actAs admin, o
      // conteúdo não é sigiloso (é o mesmo dado do monitoramento).
      listRule: null,
      viewRule: null,
      createRule: null,
      updateRule: null,
      deleteRule: null,
      indexes: [
        'CREATE INDEX idx_indicadores_sla_busca ON indicadores_sla (indicador, escopo, periodo)',
        'CREATE INDEX idx_indicadores_sla_base ON indicadores_sla (base)',
      ],
    })
    app.save(collection)
  },
  (app) => {
    try {
      const c = app.findCollectionByNameOrId('indicadores_sla')
      app.delete(c)
    } catch (err) {}
  },
)
