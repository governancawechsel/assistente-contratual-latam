/// <reference path="../pb_data/types.d.ts" />
/**
 * 0040 — Temas salvos pelo usuário na barra lateral.
 *
 * A aba "Temas" da sidebar tinha dois itens fixos no código (Escopo e SLA, PMOC e
 * rondas) e um ícone "+" que não fazia nada. Esta coleção dá suporte ao que faltava:
 * cada pessoa cria, nomeia e apaga os próprios temas.
 *
 * O tema é um ATALHO DE CONSULTA: guarda um título e a orientação que deve ir
 * pré-preenchida no campo de mensagem. Clicar no tema abre uma consulta nova com
 * esse texto pronto — não é memória do agente nem altera o prompt do sistema.
 *
 * RLS: cada usuário só vê e altera os próprios temas (user_id = @request.auth.id),
 * no mesmo padrão de chat_conversations.
 */
migrate(
  (app) => {
    if (app.hasTable('chat_temas')) return

    const temas = new Collection({
      name: 'chat_temas',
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
        { name: 'titulo', type: 'text', required: true, max: 80 },
        // Texto que vai pré-preenchido no campo de mensagem ao abrir o tema.
        { name: 'orientacao', type: 'text', required: true, max: 2000 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_chat_temas_user ON chat_temas (user_id)'],
    })
    app.save(temas)
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('chat_temas'))
    } catch (_) {
      // coleção já ausente
    }
  },
)
