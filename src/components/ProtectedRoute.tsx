import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'

/**
 * Protege as rotas do agente: sem sessão ativa, redireciona para /login.
 */
export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#060b14]">
        <div className="w-8 h-8 rounded-full border-2 border-white/10 border-t-[#14CFD9] animate-spin" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

/**
 * Rotas de autenticação: se já logado, vai direto para o agente.
 */
export function GuestRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#060b14]">
        <div className="w-8 h-8 rounded-full border-2 border-white/10 border-t-[#14CFD9] animate-spin" />
      </div>
    )
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
