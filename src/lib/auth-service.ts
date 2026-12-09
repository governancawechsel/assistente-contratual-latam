/**
 * Camada de serviço de autenticação — isolada para facilitar a troca
 * por uma API/banco real no futuro. Basta reimplementar as funções
 * deste módulo mantendo as mesmas assinaturas.
 *
 * Persistência atual: localStorage (não há backend neste projeto).
 * - Usuários em `wechsel-ai:users` (JSON array), senha como hash SHA-256.
 * - Sessão atual em `wechsel-ai:session`.
 */

const USERS_KEY = 'wechsel-ai:users'
const SESSION_KEY = 'wechsel-ai:session'

export interface StoredUser {
  id: string
  name: string
  email: string
  passwordHash: string
  createdAt: string
}

export interface PublicUser {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface AuthError {
  code: 'invalid-credentials' | 'email-taken' | 'email-not-found'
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

function toPublic({ id, name, email, createdAt }: StoredUser): PublicUser {
  return { id, name, email, createdAt }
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

export function saveSession(user: PublicUser) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
}

export function getSession(): PublicUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as PublicUser) : null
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
