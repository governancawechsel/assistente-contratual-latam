/**
 * Camada de serviço de autenticação — isolada para facilitar a troca
 * por uma API/banco real no futuro. Basta reimplementar as funções
 * deste módulo mantendo as mesmas assinaturas.
 *
 * Persistência atual: localStorage (não há backend neste projeto).
 * - Usuários em `wechsel-ai:users` (JSON array), senha como hash SHA-256.
 * - Sessão atual em `wechsel-ai:session`.
 * - Foto de perfil como data URL (imagem redimensionada) no próprio registro.
 */

const USERS_KEY = 'wechsel-ai:users'
const SESSION_KEY = 'wechsel-ai:session'

/**
 * Sessão completa: o usuário local (autenticação do app, em localStorage) +
 * o token de um usuário espelho no PocketBase, usado para persistir conversas
 * e mensagens e para chamar o agente de IA em /backend/v1/agent/*.
 */
export interface LocalSession {
  user: PublicUser
  /** Token de auth do espelho do usuário no PocketBase (pode faltar em sessões antigas). */
  pbToken: string | null
  /** id do usuário no PocketBase — dono das conversas/mensagens persistidas. */
  pbUserId: string | null
}

export interface StoredUser {
  id: string
  name: string
  email: string
  passwordHash: string
  photo: string | null
  createdAt: string
}

export interface PublicUser {
  id: string
  name: string
  email: string
  photo: string | null
  createdAt: string
}

export interface AuthError {
  code:
    | 'invalid-credentials'
    | 'email-taken'
    | 'email-not-found'
    | 'wrong-password'
    | 'weak-password'
  message: string
}

type Result<T> = { data: T; error?: never } | { data?: never; error: AuthError }

function readUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? (JSON.parse(raw) as StoredUser[]) : []
  } catch {
    return []
  }
}

function writeUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function toPublic({ id, name, email, photo, createdAt }: StoredUser): PublicUser {
  return { id, name, email, photo: photo ?? null, createdAt }
}

/** Hash simples (SHA-256 via Web Crypto). Trocar por bcrypt/argon2 no backend real. */
export async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(password)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function signUp(input: {
  name: string
  email: string
  password: string
}): Promise<Result<PublicUser>> {
  await delay(400) // simula latência de rede
  const email = input.email.trim().toLowerCase()
  const users = readUsers()
  if (users.some((u) => u.email === email)) {
    return {
      error: { code: 'email-taken', message: 'Este e-mail já possui uma conta. Faça login.' },
    }
  }
  const user: StoredUser = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email,
    passwordHash: await hashPassword(input.password),
    photo: null,
    createdAt: new Date().toISOString(),
  }
  writeUsers([...users, user])
  return { data: toPublic(user) }
}

export async function signIn(input: {
  email: string
  password: string
}): Promise<Result<PublicUser>> {
  await delay(400) // simula latência de rede
  const email = input.email.trim().toLowerCase()
  const user = readUsers().find((u) => u.email === email)
  if (!user) {
    return { error: { code: 'invalid-credentials', message: 'E-mail ou senha incorretos.' } }
  }
  const hash = await hashPassword(input.password)
  if (hash !== user.passwordHash) {
    return { error: { code: 'invalid-credentials', message: 'E-mail ou senha incorretos.' } }
  }
  return { data: toPublic(user) }
}

export async function requestPasswordReset(input: {
  email: string
}): Promise<Result<{ sent: true }>> {
  await delay(400)
  const email = input.email.trim().toLowerCase()
  const exists = readUsers().some((u) => u.email === email)
  if (!exists) {
    return {
      error: { code: 'email-not-found', message: 'Não encontramos uma conta com este e-mail.' },
    }
  }
  // Sem backend, não há envio real de e-mail: apenas confirma visualmente.
  return { data: { sent: true } }
}

/**
 * Atualiza o nome do usuário. Retorna o usuário atualizado (o chamador
 * deve propagá-lo para a sessão/contexto).
 */
export async function updateName(input: {
  userId: string
  name: string
}): Promise<Result<PublicUser>> {
  await delay(300)
  const name = input.name.trim()
  if (name.length < 2) {
    return { error: { code: 'weak-password', message: 'Informe seu nome completo.' } }
  }
  const users = readUsers()
  const user = users.find((u) => u.id === input.userId)
  if (!user) {
    return { error: { code: 'email-not-found', message: 'Conta não encontrada.' } }
  }
  user.name = name
  writeUsers(users)
  return { data: toPublic(user) }
}

/**
 * Troca a senha: valida a senha atual antes de aplicar a nova.
 */
export async function updatePassword(input: {
  userId: string
  currentPassword: string
  newPassword: string
}): Promise<Result<{ ok: true }>> {
  await delay(400)
  const users = readUsers()
  const user = users.find((u) => u.id === input.userId)
  if (!user) {
    return { error: { code: 'email-not-found', message: 'Conta não encontrada.' } }
  }
  const currentHash = await hashPassword(input.currentPassword)
  if (currentHash !== user.passwordHash) {
    return { error: { code: 'wrong-password', message: 'A senha atual está incorreta.' } }
  }
  if (
    input.newPassword.length < 8 ||
    !/[A-Za-z]/.test(input.newPassword) ||
    !/\d/.test(input.newPassword)
  ) {
    return {
      error: {
        code: 'weak-password',
        message: 'A nova senha precisa de ao menos 8 caracteres, com letras e números.',
      },
    }
  }
  user.passwordHash = await hashPassword(input.newPassword)
  writeUsers(users)
  return { data: { ok: true } }
}

/**
 * Salva ou remove a foto de perfil (data URL) do usuário.
 */
export async function updatePhoto(input: {
  userId: string
  photo: string | null
}): Promise<Result<PublicUser>> {
  await delay(200)
  const users = readUsers()
  const user = users.find((u) => u.id === input.userId)
  if (!user) {
    return { error: { code: 'email-not-found', message: 'Conta não encontrada.' } }
  }
  user.photo = input.photo
  writeUsers(users)
  return { data: toPublic(user) }
}

export function saveSession(user: PublicUser, pb: { pbToken: string; pbUserId: string } | null) {
  const session: LocalSession = {
    user,
    pbToken: pb?.pbToken ?? null,
    pbUserId: pb?.pbUserId ?? null,
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function getSession(): LocalSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as LocalSession | PublicUser
    // Sessões antigas guardavam só o PublicUser — normaliza para LocalSession.
    if (typeof (parsed as PublicUser).email === 'string' && !('pbToken' in parsed)) {
      return { user: parsed as PublicUser, pbToken: null, pbUserId: null }
    }
    return parsed as LocalSession
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}

export function signOut() {
  clearSession()
}

export function getUserInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
