/// <reference path="../pb_data/types.d.ts" />
/**
 * Coleção `imagens_geradas` — guarda as imagens criadas por IA no chat.
 *
 * Por que uma coleção: o modelo de imagem devolve a imagem em base64, e o chat
 * do agente só transporta texto. Guardar o arquivo no backend resolve isso de
 * forma limpa — o registro tem um campo `file`, o PocketBase serve a imagem por
 * URL própria, e o agente devolve no Markdown um endereço curto e estável em
 * vez de um base64 gigante dentro do histórico da conversa.
 *
 * Acesso: só o dono do registro vê o arquivo (regra por user_id). O link da
 * imagem é assinado pela API de arquivos e expira, então uma imagem gerada numa
 * conversa não fica pública.
 */
migrate(
  (app) => {
    const collection = new Collection({
      name: 'imagens_geradas',
      type: 'base',
      listRule: "@request.auth.id != '' && user_id = @request.auth.id",
      viewRule: "@request.auth.id != '' && user_id = @request.auth.id",
      createRule: null,
      updateRule: null,
      deleteRule: null,
      fields: [
        {
          name: 'user_id',
          type: 'text',
          required: true,
          max: 40,
        },
        {
          name: 'prompt',
          type: 'text',
          required: true,
          max: 2000,
        },
        {
          name: 'modelo',
          type: 'text',
          max: 60,
        },
        {
          name: 'arquivo',
          type: 'file',
          required: true,
          maxSelect: 1,
          maxSize: 10485760,
          mimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
          thumbs: ['600x0'],
        },
      ],
      indexes: ['CREATE INDEX idx_imagens_geradas_user ON imagens_geradas (user_id, created DESC)'],
    })
    app.save(collection)
  },
  (app) => {
    try {
      const collection = app.findCollectionByNameOrId('imagens_geradas')
      app.delete(collection)
    } catch (err) {
      // Já não existe: nada a desfazer.
    }
  },
)
