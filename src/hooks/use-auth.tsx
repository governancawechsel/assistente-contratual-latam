import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  confirmPasswordReset,
  currentUser,
  requestPasswordReset,
  signIn as serviceSignIn,
  signOut as serviceSignOut,
  signUp as serviceSignUp,
  updateName as serviceUpdateName,
  updatePassword as serviceUpdatePassword,
  updatePhoto as serviceUpdatePhoto,
} from '@/lib/auth-service'
import type { AuthError, PublicUser } from '@/lib/auth-service'
import pb from '@/lib/pocketbase/client'

/**
 * Sessão do app apoiada no PocketBase.
 *
 * A conta vive no banco: o token de auth fica no authStore do SDK (persistido no
 * navegador) e é validado a cada carga de página. Por isso o mesmo e-mail e
 * senha abrem a mesma conta — e o mesmo histórico de conversas — em qualquer
 * dispositivo.
 *
 * `pocketbaseIdentity` continua existindo para o resto do app: antes era um
 * "espelho" criado por uma ponte; agora é o próprio usuário autenticado.
 */
export interface PocketbaseIdentity {
  pbToken: string
  pbUserId: string
}

interface AuthContextValue {
  user: PublicUser | null
  loading: boolean
  /** Identidade no banco (dono das conversas); null enquanto não há sessão. */
  pocketbaseIdentity: PocketbaseIdentity | null
  signIn: (email: string, password: string) => Promise<AuthError | null>
  signUp: (name: string, email: string, password: string) => Promise<AuthError | null>
  signOut: () => void
  updateName: (name: string) => Promise<AuthError | null>
  updatePassword: (currentPassword: string, newPassword: string) => Promise<AuthError | null>
  updatePhoto: (photo: string | null) => Promise<AuthError | null>
  requestPasswordReset: (email: string) => Promise<AuthError | null>
  confirmPasswordReset: (token: string, password: string) => Promise<AuthError | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function identityFromStore(): PocketbaseIdentity | null {
  if (!pb.authStore.isValid || !pb.authStore.record?.id) return null
  return { pbToken: pb.authStore.token, pbUserId: pb.authStore.record.id }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null)
  const [identity, setIdentity] = useState<PocketbaseIdentity | null>(null)
  const [loading, setLoading] = useState(true)

  // Sessão inicial: o token persistido pelo SDK é revalidado no servidor.
  // Se o token venceu, o SDK limpa o authStore e a pessoa volta ao login.
  useEffect(() => {
    let cancelled = false

    async function restore() {
      if (!pb.authStore.isValid) {
        if (!cancelled) {
          setUser(null)
          setIdentity(null)
          setLoading(false)
        }
        return
      }
      try {
        const auth = await pb.collection('users').authRefresh()
        if (cancelled) return
        setUser(currentUser())
        setIdentity({
          pbToken: auth.token,
          pbUserId: auth.record.id,
        })
      } catch {
        // Token inválido/expirado: começa sem sessão.
        pb.authStore.clear()
        if (!cancelled) {
          setUser(null)
          setIdentity(null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    restore()
    return () => {
      cancelled = true
    }
  }, [])

  // Mantém a interface em sincronia se o SDK limpar o authStore sozinho
  // (token vencido durante o uso) ou se outra aba entrar/sair.
  useEffect(() => {
    return pb.authStore.onChange(() => {
      const atual = currentUser()
      setUser(atual)
      setIdentity(identityFromStore())
    })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      pocketbaseIdentity: identity,
      signIn: async (email, password) => {
        const result = await serviceSignIn({ email, password })
        if (result.error) return result.error
        setUser(result.data)
        setIdentity(identityFromStore())
        return null
      },
      signUp: async (name, email, password) => {
        const result = await serviceSignUp({ name, email, password })
        if (result.error) return result.error
        setUser(result.data)
        setIdentity(identityFromStore())
        return null
      },
      signOut: () => {
        serviceSignOut()
        setUser(null)
        setIdentity(null)
      },
      updateName: async (name) => {
        if (!user) return { code: 'email-not-found', message: 'Sessão expirada. Entre novamente.' }
        const result = await serviceUpdateName({ userId: user.id, name })
        if (result.error) return result.error
        setUser(result.data)
        return null
      },
      updatePassword: async (currentPassword, newPassword) => {
        if (!user) return { code: 'email-not-found', message: 'Sessão expirada. Entre novamente.' }
        const result = await serviceUpdatePassword({
          userId: user.id,
          currentPassword,
          newPassword,
        })
        if (result.error) return result.error
        // Trocar a senha invalida o token: renova para não derrubar a sessão.
        try {
          await pb.collection('users').authRefresh()
          setIdentity(identityFromStore())
        } catch {
          // se a renovação falhar, o próximo acesso pede login
        }
        return null
      },
      updatePhoto: async (photo) => {
        if (!user) return { code: 'email-not-found', message: 'Sessão expirada. Entre novamente.' }
        const result = await serviceUpdatePhoto({ userId: user.id, photo })
        if (result.error) return result.error
        setUser(result.data)
        return null
      },
      requestPasswordReset: async (email) => {
        const result = await requestPasswordReset({ email })
        return result.error ?? null
      },
      confirmPasswordReset: async (token, password) => {
        const result = await confirmPasswordReset({ token, password })
        return result.error ?? null
      },
    }),
    [user, loading, identity],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}

export type { AuthError, PublicUser }
