import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'

/**
 * Autenticação contra o banco (PocketBase), não mais contra o localStorage.
 *
 * POR QUE MUDOU: antes o login era local — o usuário e a senha (hash) viviam no
 * localStorage do navegador. Resultado: quem entrava em outro dispositivo não
 * tinha conta, e o histórico de conversas "sumia". Pior, a ponte de identidade
 * criava um registro no PocketBase e devolvia um token para QUALQUER e-mail,
 * sem conferir senha.
 *
 * AGORA: a conta é um registro da coleção `users` do PocketBase. As credenciais
 * são conferidas no servidor, o token fica no authStore (que persiste entre
 * recarregamentos) e o mesmo e-mail + senha funciona em qualquer dispositivo.
 * O id do usuário é o dono das conversas, então o histórico acompanha a conta.
 */
export interface PublicUser {
  id: string
  name: string
  email: string
  /** URL do avatar no servidor (null quando não há foto). */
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
    | 'network'
  message: string
}

type Result<T> = { data: T; error?: never } | { data?: never; error: AuthError }

/** Converte o registro do PocketBase no usuário que a interface usa. */
export function toPublicUser(record: RecordModel | null | undefined): PublicUser | null {
  if (!record) return null
  const avatar = record.avatar ? String(record.avatar) : ''
  return {
    id: record.id,
    name: String(record.name || ''),
    email: String(record.email || ''),
    photo: avatar ? pb.files.getURL(record, avatar) : null,
    createdAt: String(record.created || ''),
  }
}

/** Usuário da sessão atual, lido do authStore (persistido pelo SDK). */
export function currentUser(): PublicUser | null {
  if (!pb.authStore.isValid) return null
  return toPublicUser(pb.authStore.record)
}

export function getUserInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

/** Traduz o erro do PocketBase numa mensagem que a pessoa entende. */
function mapError(err: unknown): AuthError {
  const any = err as {
    status?: number
    response?: { message?: string; data?: Record<string, { message?: string }> }
  }
  const status = any?.status || 0
  const data = any?.response?.data || {}

  if (data.email?.message) {
    return {
      code: 'email-taken',
      message: 'Este e-mail já possui uma conta. Use "Esqueci minha senha" ou entre.',
    }
  }
  if (data.password?.message) {
    return {
      code: 'weak-password',
      message: 'Senha inválida: use ao menos 8 caracteres, com letras e números.',
    }
  }
  if (status === 400) {
    return { code: 'invalid-credentials', message: 'E-mail ou senha incorretos.' }
  }
  if (status === 403) {
    return { code: 'invalid-credentials', message: 'Acesso não autorizado para esta conta.' }
  }
  if (status === 0) {
    return {
      code: 'network',
      message: 'Não foi possível falar com o servidor. Verifique a conexão.',
    }
  }
  return {
    code: 'invalid-credentials',
    message: any?.response?.message || 'Não foi possível concluir a operação. Tente novamente.',
  }
}

export async function signIn(input: {
  email: string
  password: string
}): Promise<Result<PublicUser>> {
  try {
    const auth = await pb
      .collection('users')
      .authWithPassword(input.email.trim().toLowerCase(), input.password)
    const user = toPublicUser(auth.record)
    if (!user) {
      return { error: { code: 'invalid-credentials', message: 'E-mail ou senha incorretos.' } }
    }
    return { data: user }
  } catch (err) {
    return { error: mapError(err) }
  }
}

export async function signUp(input: {
  name: string
  email: string
  password: string
}): Promise<Result<PublicUser>> {
  const email = input.email.trim().toLowerCase()
  try {
    await pb.collection('users').create({
      email,
      password: input.password,
      passwordConfirm: input.password,
      name: input.name.trim(),
      emailVisibility: true,
    })
  } catch (err) {
    return { error: mapError(err) }
  }

  // Entra direto: a conta já existe no banco e a senha acabou de ser definida.
  const login = await signIn({ email, password: input.password })
  if (login.error) return login

  // E-mail de confirmação é cortesia: se o envio falhar, o cadastro continua válido.
  try {
    await pb.collection('users').requestVerification(email)
  } catch {
    // sem prejuízo para o acesso
  }
  return login
}

export function signOut() {
  pb.authStore.clear()
}

export async function requestPasswordReset(input: {
  email: string
}): Promise<Result<{ sent: true }>> {
  try {
    await pb.collection('users').requestPasswordReset(input.email.trim().toLowerCase())
    // A resposta é sempre a mesma, exista ou não a conta (não revela cadastro).
    return { data: { sent: true } }
  } catch (err) {
    const e = mapError(err)
    // Limite de envio não deve virar "e-mail não encontrado".
    return { error: e }
  }
}

export async function confirmPasswordReset(input: {
  token: string
  password: string
}): Promise<Result<{ ok: true }>> {
  try {
    await pb.collection('users').confirmPasswordReset(input.token, input.password, input.password)
    return { data: { ok: true } }
  } catch (err) {
    const any = err as { status?: number; response?: { message?: string } }
    if (any?.status === 400) {
      return {
        error: {
          code: 'weak-password',
          message:
            'Link inválido ou expirado, ou senha fora do padrão (mínimo 8 caracteres, com letras e números).',
        },
      }
    }
    return { error: mapError(err) }
  }
}

export async function updateName(input: {
  userId: string
  name: string
}): Promise<Result<PublicUser>> {
  const name = input.name.trim()
  if (name.length < 2) {
    return { error: { code: 'weak-password', message: 'Informe seu nome completo.' } }
  }
  try {
    const rec = await pb.collection('users').update(input.userId, { name })
    return { data: toPublicUser(rec)! }
  } catch (err) {
    return { error: mapError(err) }
  }
}

export async function updatePassword(input: {
  userId: string
  currentPassword: string
  newPassword: string
}): Promise<Result<{ ok: true }>> {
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
  try {
    await pb.collection('users').update(input.userId, {
      oldPassword: input.currentPassword,
      password: input.newPassword,
      passwordConfirm: input.newPassword,
    })
    return { data: { ok: true } }
  } catch (err) {
    const any = err as {
      status?: number
      response?: { data?: Record<string, { message?: string }> }
    }
    if (any?.response?.data?.oldPassword) {
      return { error: { code: 'wrong-password', message: 'A senha atual está incorreta.' } }
    }
    return { error: mapError(err) }
  }
}

/** Converte o data URL que a tela gera em arquivo para enviar ao servidor. */
function dataUrlToBlob(dataUrl: string): Blob | null {
  const match = /^data:([^;]+);base64,(.*)$/.exec(dataUrl)
  if (!match) return null
  const mime = match[1]
  const bin = atob(match[2])
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}

export async function updatePhoto(input: {
  userId: string
  photo: string | null
}): Promise<Result<PublicUser>> {
  try {
    if (!input.photo) {
      const rec = await pb.collection('users').update(input.userId, { avatar: null })
      return { data: toPublicUser(rec)! }
    }
    const blob = dataUrlToBlob(input.photo)
    if (!blob) {
      return {
        error: { code: 'weak-password', message: 'Não foi possível ler a imagem escolhida.' },
      }
    }
    const ext = blob.type.split('/')[1] || 'png'
    const file = new File([blob], `avatar.${ext}`, { type: blob.type })
    const rec = await pb.collection('users').update(input.userId, { avatar: file })
    return { data: toPublicUser(rec)! }
  } catch (err) {
    return { error: mapError(err) }
  }
}
