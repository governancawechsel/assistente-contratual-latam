import pb from '@/lib/pocketbase/client'

/**
 * Ponte de identidade: o login do app continua o local (localStorage), mas as
 * conversas pertencem a um usuário REAL do PocketBase — o runtime de agentes
 * exige um registro existente em `users` e as regras das coleções de chat
 * usam @request.auth.id.
 *
 * Ao entrar no app, o hook /backend/v1/identity/bridge garante o espelho com o
 * mesmo e-mail e devolve um token de auth. O espelho fica "logado" no authStore
 * do cliente PocketBase, que envia o token em todas as chamadas de histórico e
 * de chat do agente.
 */
export interface PocketbaseIdentity {
  pbToken: string
  pbUserId: string
}

export async function ensurePocketbaseIdentity(user: {
  id: string
  email: string
  name: string
}): Promise<PocketbaseIdentity> {
  const email = user.email.trim().toLowerCase()
  const identityKey = `wechsel-ai:pb-user:${user.id}`

  // Espelho já resolvido nesta sessão (token válido e do mesmo usuário).
  if (pb.authStore.isValid && pb.authStore.record?.email === email) {
    const existing = localStorage.getItem(identityKey)
    if (existing) return { pbToken: pb.authStore.token, pbUserId: existing }
  }

  const res = await fetch(`${import.meta.env.VITE_POCKETBASE_URL}/backend/v1/identity/bridge`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name: user.name }),
  })

  const payload = (await res.json().catch(() => null)) as {
    id?: string
    token?: string
    error?: string
  } | null
  if (!res.ok || !payload?.id || !payload?.token) {
    throw new Error(payload?.error || 'Não foi possível vincular sua conta ao armazenamento.')
  }

  pb.authStore.save(payload.token, {
    id: payload.id,
    email,
    collectionId: '_pb_users_auth_',
    collectionName: 'users',
  })
  localStorage.setItem(identityKey, payload.id)
  return { pbToken: payload.token, pbUserId: payload.id }
}

/** Desfaz a sessão do espelho no PocketBase (chamado no logout do app). */
export function clearPocketbaseIdentity() {
  pb.authStore.clear()
}
