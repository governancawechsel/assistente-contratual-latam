/// <reference path="../pb_data/types.d.ts" />
/**
 * Coleções de conversas e mensagens do assistente contratual.
 * Idempotente: verifica a existência das coleções antes de criar
 * (no-op em banco vazio e em réplicas onde já foi aplicada).
 */
migrate(
  (app) => {
    if (!app.hasTable('chat_conversations')) {
      const conversations = new Collection({
        name: 'chat_conversations',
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
          { name: 'title', type: 'text', required: true, max: 120 },
          { name: 'last_message_at', type: 'date' },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
          { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
        indexes: ['CREATE INDEX idx_chat_conv_user ON chat_conversations (user_id, updated DESC)'],
      })
      app.save(conversations)
    }

    if (!app.hasTable('chat_messages')) {
      const messages = new Collection({
        name: 'chat_messages',
        type: 'base',
        listRule: "@request.auth.id != '' && conversation_id.user_id = @request.auth.id",
        viewRule: "@request.auth.id != '' && conversation_id.user_id = @request.auth.id",
        createRule: "@request.auth.id != '' && conversation_id.user_id = @request.auth.id",
        updateRule: "@request.auth.id != '' && conversation_id.user_id = @request.auth.id",
        deleteRule: "@request.auth.id != '' && conversation_id.user_id = @request.auth.id",
        fields: [
          {
            name: 'conversation_id',
            type: 'relation',
            required: true,
            collectionId: app.findCollectionByNameOrId('chat_conversations').id,
            cascadeDelete: true,
            maxSelect: 1,
          },
          {
            name: 'role',
            type: 'select',
            required: true,
            values: ['user', 'assistant'],
            maxSelect: 1,
          },
          { name: 'content', type: 'text', required: true },
          { name: 'seq', type: 'number', required: true, onlyInt: true },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
          { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
        indexes: ['CREATE INDEX idx_chat_msg_conv_seq ON chat_messages (conversation_id, seq)'],
      })
      app.save(messages)
    }
  },
  (app) => {
    for (const name of ['chat_messages', 'chat_conversations']) {
      try {
        const col = app.findCollectionByNameOrId(name)
        app.delete(col)
      } catch (_) {
        // já não existe — nada a reverter
      }
    }
  },
)
