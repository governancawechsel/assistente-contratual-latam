/// <reference path="../pb_data/types.d.ts" />
/**
 * O id de conversa usado pelo agente nativo ($ai.agents) é PROPRIEDADE DO
 * RUNTIME — não pode ser gerado no cliente. Este campo guarda, no espelho
 * local (chat_conversations), o id de conversa real devolvido pelo agente
 * (X-Conversation-Id / done event), para que as mensagens seguintes da MESMA
 * conversa caiam no mesmo thread do agente em vez de um "conversation not found".
 */
migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('chat_conversations')
    if (!col.fields.getByName('agent_conversation_id')) {
      col.fields.add(new TextField({ name: 'agent_conversation_id', max: 64 }))
      app.save(col)
    }
  },
  (app) => {
    const col = app.findCollectionByNameOrId('chat_conversations')
    if (col.fields.getByName('agent_conversation_id')) {
      col.fields.removeByName('agent_conversation_id')
      app.save(col)
    }
  },
)
