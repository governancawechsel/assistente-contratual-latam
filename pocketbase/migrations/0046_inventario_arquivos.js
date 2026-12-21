/// <reference path="../pb_data/types.d.ts" />
/**
 * 0046 — Índice do inventário de arquivos da LATAM.
 *
 * O QUE É: a planilha do dono (118.302 arquivos) vira um índice de PASTAS.
 * A pergunta típica é "onde encontro X", e a pasta é a unidade que responde
 * isso — 4.209 pastas em vez de 118 mil arquivos.
 *
 * POR QUE UMA COLEÇÃO: o índice tem ~2 MB. Não cabe no prompt (que vai em toda
 * mensagem) nem em arquivo lido pelo hook (o build só copia os .js de
 * pb_hooks). No banco, o hook consulta quando a pergunta pede um documento.
 *
 * CAMPOS:
 *  - pasta     caminho a partir da categoria ("PREVENTIVAS\2023\02. FEVEREIRO\GIG")
 *  - categoria primeiro nível, para agrupar ("PREVENTIVAS")
 *  - qtd       quantos arquivos existem nessa pasta
 *  - exemplos  alguns nomes de arquivo, para a pessoa reconhecer o lugar
 *  - busca     pasta + exemplos sem acento e em minúsculas (filtro do hook)
 *
 * REGRAS: só o servidor lê e escreve (sem RLS pública). O conteúdo é caminho de
 * rede interna da Wechsel — não é dado para o navegador.
 */
migrate(
  (app) => {
    const collection = new Collection({
      name: 'inventario_arquivos',
      type: 'base',
      listRule: null,
      viewRule: null,
      createRule: null,
      updateRule: null,
      deleteRule: null,
      fields: [
        { name: 'pasta', type: 'text', required: true, max: 500 },
        { name: 'categoria', type: 'text', required: true, max: 100 },
        { name: 'qtd', type: 'number', required: true, onlyInt: true },
        { name: 'exemplos', type: 'text', max: 1000 },
        { name: 'busca', type: 'text', max: 2000 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('inventario_arquivos')
    app.delete(collection)
  },
)
