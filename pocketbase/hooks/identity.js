/// <reference path="../pb_data/types.d.ts" />
/**
 * Ponte de identidade: o login do app é local (localStorage), mas as conversas
 * pertencem a um usuário REAL do PocketBase — o runtime de agentes exige um
 * registro existente em users e as regras das coleções de chat usam
 * @request.auth.id.
 *
 * POST /backend/v1/identity/bridge { email, name } → { id, token }
 *
 * Cria (ou reusa) o espelho com o mesmo e-mail e devolve um token de auth.
 * A senha do espelho é aleatória e descartada: o app usa este token efêmero,
 * nunca a senha — o login do app continua sendo o local (localStorage).
 */
routerAdd('POST', '/backend/v1/identity/bridge', (e) => {
  const body = e.requestInfo().body || {}
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!email || email.indexOf('@') === -1) {
    return e.badRequestError('E-mail inválido.')
  }

  try {
    // Em pb_hooks o app vem no evento (e.app) — não existe como global.
    let record
    try {
      record = e.app.findAuthRecordByEmail('_pb_users_auth_', email)
    } catch (_) {
      record = null
    }

    if (!record) {
      const users = e.app.findCollectionByNameOrId('_pb_users_auth_')
      record = new Record(users)
      record.setEmail(email)
      record.setPassword($security.randomString(24))
      record.setVerified(true)
      if (name) record.set('name', name)
      e.app.save(record)
    } else if (name && record.getString('name') !== name) {
      record.set('name', name)
      e.app.save(record)
    }

    const token = record.newAuthToken()
    return e.json(200, { id: record.id, token })
  } catch (err) {
    if (err instanceof BadRequestError) return e.json(400, { error: err.message })
    throw err
  }
})
