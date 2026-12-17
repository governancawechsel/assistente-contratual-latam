/// <reference path="../pb_data/types.d.ts" />
/**
 * 0043 — Favoritar conversa.
 *
 * O cabeçalho do chat já tinha um botão de estrela ("Favoritar") sem função, e
 * a barra lateral não tinha como destacar uma conversa do histórico.
 *
 * Este campo guarda a marcação em `chat_conversations`. É booleano simples: a
 * conversa já pertence a um usuário (RLS por user_id), então favoritar é um
 * atributo da própria conversa, não uma tabela à parte. A ordenação das
 * favoritas usa o mesmo `-updated` do histórico.
 *
 * Idempotente: só adiciona se o campo ainda não existir.
 */
migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('chat_conversations')
    if (!col.fields.getByName('favorited')) {
      col.fields.add(new BoolField({ name: 'favorited' }))
      app.save(col)
    }
  },
  (app) => {
    const col = app.findCollectionByNameOrId('chat_conversations')
    if (col.fields.getByName('favorited')) {
      col.fields.removeByName('favorited')
      app.save(col)
    }
  },
)
