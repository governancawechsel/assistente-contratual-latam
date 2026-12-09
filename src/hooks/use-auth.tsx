import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  clearSession,
  getSession,
  saveSession,
  signIn,
  signOut as serviceSignOut,
  signUp,
  updateName as serviceUpdateName,
  updatePassword as serviceUpdatePassword,
  updatePhoto as serviceUpdatePhoto,
} from '@/lib/auth-service'
import type { AuthError, LocalSession, PublicUser } from '@/lib/auth-service'
import { clearPocketbaseIdentity, ensurePocketbaseIdentity } from '@/services/identity'
import type { PocketbaseIdentity } from '@/services/identity'

interface AuthContextValue {
  user: PublicUser | null
  loading: boolean
  /** Identidade PocketBase da sessão (dono das conversas); null enquanto a ponte não está pronta. */
  pocketbaseIdentity: PocketbaseIdentity | null
  signIn: (email: string, password: string) => Promise<AuthError | null>
  signUp: (name: string, email: string, password: string) => Promise<AuthError | null>
  signOut: () => void
  updateName: (name: string) => Promise<AuthError | null>
  updatePassword: (currentPassword: string, newPassword: string) => Promise<AuthError | null>
  updatePhoto: (photo: string | null) => Promise<AuthError | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null)
  const [identity, setIdentity] = useState<PocketbaseIdentity | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    const current = getSession()
    setUser(current?.user ?? null)
    setLoading(false)

    // Garante o espelho do usuário no PocketBase (identidade das conversas).
    // Sem a ponte, o app continua usável: o histórico apenas não persiste.
    if (current?.user) {
      ensurePocketbaseIdentity(current.user)
        .then((pbIdentity) => {
          if (!cancelled) setIdentity(pbIdentity)
        })
        .catch(() => {
          // Sessão local continua válida; conversas não persistem sem a ponte.
        })
    }
    return () => {
      cancelled = true
    }
  }, [])

  // O login local (signIn/signUp do auth-service) muda o usuário sem mudar a
  // identidade do PocketBase: reage a essa troca recriando a ponte.
  useEffect(() => {
    if (!user || identity?.pbUserId) return
    let cancelled = false
    ensurePocketbaseIdentity(user)
      .then((pbIdentity) => {
        if (!cancelled) setIdentity(pbIdentity)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [user, identity])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      pocketbaseIdentity: identity,
      signIn: async (email, password) => {
        const result = await signIn({ email, password })
        if (result.error) return result.error
        setUser(result.data)
        setIdentity(null) // a ponte é recriada para o novo usuário
        try {
          const pbIdentity = await ensurePocketbaseIdentity(result.data)
          saveSession(result.data, pbIdentity)
          setIdentity(pbIdentity)
        } catch {
          saveSession(result.data, null)
        }
        return null
      },
      signUp: async (name, email, password) => {
        const result = await signUp({ name, email, password })
        if (result.error) return result.error
        setUser(result.data)
        setIdentity(null)
        try {
          const pbIdentity = await ensurePocketbaseIdentity(result.data)
          saveSession(result.data, pbIdentity)
          setIdentity(pbIdentity)
        } catch {
          saveSession(result.data, null)
        }
        return null
      },
      signOut: () => {
        serviceSignOut()
        clearPocketbaseIdentity()
        setUser(null)
        setIdentity(null)
      },
      updateName: async (name) => {
        if (!user) return { code: 'email-not-found', message: 'Sessão expirada. Entre novamente.' }
        const result = await serviceUpdateName({ userId: user.id, name })
        if (result.error) return result.error
        setUser(result.data)
        if (identity) saveSession(result.data, identity)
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
        return null
      },
      updatePhoto: async (photo) => {
        if (!user) return { code: 'email-not-found', message: 'Sessão expirada. Entre novamente.' }
        const result = await serviceUpdatePhoto({ userId: user.id, photo })
        if (result.error) return result.error
        setUser(result.data)
        if (identity) saveSession(result.data, identity)
        return null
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
