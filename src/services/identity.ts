import pb from '@/lib/pocketbase/client'

/**
 * Identidade no banco.
 *
 * Antes existia uma "ponte" que criava um espelho do usuário e devolvia um token
 * sem conferir senha. Com o login agora sendo o do PocketBase, a identidade é o
 * próprio usuário autenticado — não há mais nada a criar.
 *
 * O arquivo é mantido porque outros módulos importam estes nomes.
 */
export interface PocketbaseIdentity {
  pbToken: string
  pbUserId: string
}

/** Identidade da sessão atual (null quando não há sessão válida). */
export function currentIdentity(): PocketbaseIdentity | null {
  if (!pb.authStore.isValid || !pb.authStore.record?.id) return null
  return { pbToken: pb.authStore.token, pbUserId: pb.authStore.record.id }
}

/** Encerra a sessão no banco (o chamador limpa o estado da interface). */
export function clearPocketbaseIdentity() {
  pb.authStore.clear()
}
