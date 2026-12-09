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
import type { AuthError, PublicUser } from '@/lib/auth-service'

interface AuthContextValue {
  user: PublicUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<AuthError | null>
  signUp: (name: string, email: string, password: string) => Promise<AuthError | null>
  signOut: () => void
  updateName: (name: string) => Promise<AuthError | null>
  updatePassword: (currentPassword: string, newPassword: string) => Promise<AuthError | null>
  updatePhoto: (photo: string | null) => Promise<AuthError | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function persist(next: PublicUser): PublicUser {
  saveSession(next)
  return next
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setUser(getSession())
    setLoading(false)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signIn: async (email, password) => {
        const result = await signIn({ email, password })
        if (result.error) return result.error
        setUser(persist(result.data))
        return null
      },
      signUp: async (name, email, password) => {
        const result = await signUp({ name, email, password })
        if (result.error) return result.error
        setUser(persist(result.data))
        return null
      },
      signOut: () => {
        serviceSignOut()
        setUser(null)
      },
      updateName: async (name) => {
        if (!user) return { code: 'email-not-found', message: 'Sessão expirada. Entre novamente.' }
        const result = await serviceUpdateName({ userId: user.id, name })
        if (result.error) return result.error
        setUser(persist(result.data))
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
        setUser(persist(result.data))
        return null
      },
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}

export type { AuthError, PublicUser }
