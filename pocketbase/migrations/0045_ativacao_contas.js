/// <reference path="../pb_data/types.d.ts" />
/**
 * 0045 — Primeiro acesso de quem já tinha conta antes do login no banco.
 *
 * O QUE ACONTECEU: até aqui o login era local (localStorage) e a "ponte" criava
 * um registro no PocketBase com senha ALEATÓRIA, só para dar um dono às
 * conversas. Ninguém sabe essa senha, então essas contas não conseguem entrar
 * na tela de login nova.
 *
 * O QUE ESTA MIGRATION FAZ: marca essas contas com `precisa_ativar = true`.
 * A tela de login, ao receber "e-mail ou senha incorretos" de uma conta marcada,
 * oferece o botão "Ativar meu acesso" — que dispara o e-mail de redefinição de
 * senha. A pessoa define a senha dela e passa a entrar normalmente, em qualquer
 * dispositivo, mantendo o histórico (o id do usuário não muda).
 *
 * POR QUE NÃO DEFINIR UMA SENHA PADRÃO: senha conhecida em massa é pior do que
 * um passo de ativação — qualquer pessoa entraria em qualquer conta.
 *
 * Contas criadas a partir de agora já nascem com senha escolhida pela pessoa,
 * então ficam com `precisa_ativar = false`.
 */
migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    if (!users.fields.getByName('precisa_ativar')) {
      users.fields.add(new BoolField({ name: 'precisa_ativar' }))
      app.save(users)
    }

    // Toda conta que já existia antes desta migration entrou pela ponte antiga.
    const existentes = app.findAllRecords('_pb_users_auth_')
    for (let i = 0; i < existentes.length; i++) {
      const reg = existentes[i]
      if (!reg.getBool('precisa_ativar')) {
        reg.set('precisa_ativar', true)
        app.save(reg)
      }
    }
  },
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    if (users.fields.getByName('precisa_ativar')) {
      users.fields.removeByName('precisa_ativar')
      app.save(users)
    }
  },
)
