/// <reference path="../pb_data/types.d.ts" />
/**
 * Diagnóstico TEMPORÁRIO da migração de login (será removido).
 *
 * GET /backend/v1/_diag/contas — só responde ao dono (dadosgovernanca02@wechsel.com.br).
 * Devolve quantas contas existem, os e-mails e se cada uma tem senha utilizável
 * (as criadas pela ponte antiga receberam senha aleatória, então ninguém consegue
 * entrar com elas).
 */
routerAdd(
  'GET',
  '/backend/v1/_diag/contas',
  (e) => {
    const email = String(e.auth?.getString('email') || '').toLowerCase()
    if (email !== 'dadosgovernanca02@wechsel.com.br') {
      return e.forbiddenError('Somente o responsável pela governança.')
    }
    const regs = e.app.findAllRecords('_pb_users_auth_')
    const lista = []
    for (let i = 0; i < regs.length; i++) {
      const r = regs[i]
      lista.push({
        id: r.id,
        email: r.getString('email'),
        nome: r.getString('name'),
        criado: r.getString('created'),
        verificado: r.getBool('verified'),
      })
    }
    return e.json(200, { total: lista.length, contas: lista })
  },
  $apis.requireAuth(),
)
