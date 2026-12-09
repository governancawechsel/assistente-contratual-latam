import { Link } from 'react-router-dom'
import { Brain } from 'lucide-react'

/**
 * Moldura visual compartilhada pelas telas de Login, Cadastro e
 * Recuperação de senha — mesma base escura do chat, com acentos
 * Wechsel (turquesa #14CFD9 / coral #E7A565) e LATAM (índigo #1B0088
 * / coral #F64C60) aplicados com sutileza.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#060b14] text-foreground font-sans relative overflow-hidden flex flex-col selection:bg-cyan-500/30">
      {/* Fundo ambiente: mesmas bolhas do Layout, tingidas com as cores das marcas */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden mix-blend-screen opacity-80">
        <div
          className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#14CFD9] rounded-full blur-[140px] opacity-20 animate-pulse motion-reduce:animate-none"
          style={{ animationDuration: '8s' }}
        />
        <div
          className="absolute bottom-[-10%] right-[-20%] w-[70%] h-[70%] bg-[#1B0088] rounded-full blur-[150px] opacity-50 animate-pulse motion-reduce:animate-none"
          style={{ animationDuration: '12s' }}
        />
        <div
          className="absolute top-[30%] right-[10%] w-[40%] h-[40%] bg-[#F64C60] rounded-full blur-[120px] opacity-20 animate-pulse motion-reduce:animate-none"
          style={{ animationDuration: '10s' }}
        />
        <div className="absolute top-[10%] left-[30%] w-[30%] h-[30%] bg-[#E7A565] rounded-full blur-[100px] opacity-10" />
      </div>

      <header className="relative z-10 flex items-center justify-between p-4 md:px-8 h-16 shrink-0">
        <Link to="/login" className="flex items-center gap-2 px-2">
          <Brain className="w-6 h-6 text-[#14CFD9]" />
          <span className="font-bold text-lg tracking-tight text-white">synapse</span>
          <span className="hidden sm:inline text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40 ml-1 border-l border-white/10 pl-3">
            Wechsel × LATAM
          </span>
        </Link>
        <span className="hidden md:inline text-xs text-white/40">
          Agente de IA · Wechsel × LATAM
        </span>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md animate-slide-up-fade">{children}</div>
      </main>

      <footer className="relative z-10 py-6 text-center text-xs text-white/30">
        © {new Date().getFullYear()} Synapse · Wechsel × LATAM
      </footer>
    </div>
  )
}
