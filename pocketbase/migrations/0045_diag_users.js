/// <reference path="../pb_data/types.d.ts" />
/**
 * Diagnóstico temporário: registra no log quantas contas existem e quais são,
 * para planejar a migração do login local para o login real do PocketBase.
 * Não altera nada. Em migration o app vem no argumento, não como $app global.
 */
migrate(
  (app) => {
    try {
      const regs = app.findAllRecords('_pb_users_auth_')
      const emails = []
      for (let i = 0; i < regs.length; i++) {
        emails.push(regs[i].getString('email'))
      }
      app.logger().info('DIAG_USERS total=' + regs.length + ' emails=' + emails.join(', '))
    } catch (err) {
      app.logger().error('DIAG_USERS falhou: ' + String(err))
    }
  },
  (app) => {},
)
