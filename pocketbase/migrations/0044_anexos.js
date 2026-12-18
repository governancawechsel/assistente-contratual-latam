/// <reference path="../pb_data/types.d.ts" />
/**
 * 0044 — Anexos de documento nas conversas.
 *
 * O botão de clipe no campo de mensagem existia e não fazia nada. Este é o
 * armazenamento do arquivo que a pessoa anexa, mais o texto já convertido
 * dele.
 *
 * Por que guardar o texto extraído: o modelo do agente é text-only. Quem lê o
 * documento é o hook de upload, no servidor, com $documents.toMarkdown (que
 * preserva títulos, listas e TABELAS). O Markdown resultante é gravado aqui e
 * injetado na pergunta no envio — assim o arquivo é convertido UMA vez, e não
 * a cada turno da conversa.
 *
 * Por que o arquivo também fica: a pessoa pode reabrir/baixar o que anexou, e
 * o vínculo com a mensagem fica auditável.
 *
 * RLS por user_id, como em chat_conversations: o anexo pertence a quem enviou.
 * `message_id` é texto, não relação, de propósito: quando a pessoa edita o
 * último prompt, as mensagens seguintes são apagadas (editLastUserMessage), e
 * uma relação com cascadeDelete levaria o arquivo junto.
 */
migrate(
  (app) => {
    if (app.hasTable('chat_attachments')) return

    const col = new Collection({
      name: 'chat_attachments',
      type: 'base',
      listRule: "@request.auth.id != '' && user_id = @request.auth.id",
      viewRule: "@request.auth.id != '' && user_id = @request.auth.id",
      createRule: "@request.auth.id != '' && user_id = @request.auth.id",
      updateRule: "@request.auth.id != '' && user_id = @request.auth.id",
      deleteRule: "@request.auth.id != '' && user_id = @request.auth.id",
      fields: [
        {
          name: 'user_id',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'conversation_id',
          type: 'relation',
          required: false,
          collectionId: app.findCollectionByNameOrId('chat_conversations').id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        // Id da linha em chat_messages que carrega o anexo (texto: sem cascade).
        { name: 'message_id', type: 'text', max: 64 },
        { name: 'nome', type: 'text', required: true, max: 255 },
        { name: 'mime', type: 'text', max: 120 },
        { name: 'tamanho', type: 'number', onlyInt: true },
        // Texto do documento já convertido para Markdown (o que vai ao modelo).
        { name: 'texto', type: 'text' },
        { name: 'truncado', type: 'bool' },
        { name: 'arquivo', type: 'file', maxSelect: 1, maxSize: 10485760 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_chat_att_user ON chat_attachments (user_id)'],
    })
    app.save(col)
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('chat_attachments'))
    } catch (_) {
      // já não existe
    }
  },
)
