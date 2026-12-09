import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  clearSession,
  getSession,
  saveSession,
  signIn,
  signOut as serviceSignOut,
  signUp,
} from '@/lib/auth-service'
import type { AuthError, PublicUser } from '@/lib/auth-service'

interface AuthContextValue {
  user: PublicUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<AuthError | null>
  signUp: (name: string, email: string, password: string) => Promise<AuthError | null>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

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
        saveSession(result.data)
        setUser(result.data)
        return null
      },
      signUp: async (name, email, password) => {
        const result = await signUp({ name, email, password })
        if (result.error) return result.error
        saveSession(result.data)
        setUser(result.data)
        return null
      },
      signOut: () => {
        serviceSignOut()
        setUser(null)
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
