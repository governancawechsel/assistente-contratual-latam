/* 404 Page - Displays when a user attempts to access a non-existent route */
import { useLocation, Link } from 'react-router-dom'
import { useEffect } from 'react'
import { WechselLogo } from '@/components/WechselLogo'

const NotFound = () => {
  const location = useLocation()

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname)
  }, [location.pathname])

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#001336] px-4 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none overflow-hidden mix-blend-screen opacity-60">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#14CDD7] rounded-full blur-[150px] opacity-[0.15]" />
        <div className="absolute bottom-[-15%] right-[-15%] w-[65%] h-[65%] bg-[#3B118D] rounded-full blur-[160px] opacity-40" />
      </div>

      <div className="relative z-10 text-center">
        <div className="flex justify-center mb-8">
          <WechselLogo size="md" showTagline />
        </div>
        <p className="font-display text-6xl font-semibold text-brand-gradient mb-4">404</p>
        <h1 className="text-xl font-medium text-white mb-2">Página não encontrada</h1>
        <p className="text-white/45 mb-8">O endereço acessado não existe ou foi movido.</p>
        <Link
          to="/"
          className="inline-flex items-center justify-center h-10 px-5 rounded-xl font-medium text-[#001336] text-sm bg-[linear-gradient(100deg,#14CDD7_0%,#59DB8C_55%,#CCF224_100%)] hover:brightness-105 transition-all"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  )
}

export default NotFound
