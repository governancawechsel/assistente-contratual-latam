/// <reference path="../pb_data/types.d.ts" />
/**
 * ROTA DESATIVADA — a ponte de identidade não existe mais.
 *
 * POR QUE: ela criava um usuário no PocketBase e devolvia um token de auth para
 * QUALQUER e-mail informado, sem conferir senha. Enquanto o login era local
 * isso passava despercebido; com o login passando a ser o do banco, manter esta
 * rota seria uma porta aberta: qualquer pessoa digitaria um e-mail de outra e
 * receberia acesso ao histórico dela.
 *
 * O arquivo fica como placeholder porque apagar um hook quebra o deploy
 * (`file not found on pod`). Responde 410 (Gone) para deixar claro que a rota
 * foi removida de propósito.
 */
routerAdd('POST', '/backend/v1/identity/bridge', (e) => {
  return e.json(410, {
    error: 'Esta rota foi desativada. O acesso agora é feito com e-mail e senha na tela de login.',
  })
})
