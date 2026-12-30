import { Link } from 'react-router-dom'
import { WechselLogo } from '@/components/WechselLogo'
import { AGENT_NAME, AGENT_TAGLINE } from '@/lib/agentIdentity'

/**
 * Moldura visual compartilhada por Login, Cadastro e Recuperação de senha.
 * Fundo #001336 com halos nas cores da marca (ciano, violeta, limão).
 *
 * O Liminha saiu daqui em 30/12: ele deixou de ser popup de canto e passou a
 * viver dentro do chat, ao lado das respostas (ver LiminhaAvatar). Nas telas de
 * autenticação ele não aparece — quem ainda não entrou não está conversando.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#001336] text-foreground font-sans relative overflow-hidden flex flex-col selection:bg-[#14CDD7]/30">
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden mix-blend-screen opacity-70">
        <div
          className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#14CDD7] rounded-full blur-[150px] opacity-[0.18] animate-pulse motion-reduce:animate-none"
          style={{ animationDuration: '9s' }}
        />
        <div
          className="absolute bottom-[-12%] right-[-18%] w-[70%] h-[70%] bg-[#3B118D] rounded-full blur-[160px] opacity-45 animate-pulse motion-reduce:animate-none"
          style={{ animationDuration: '13s' }}
        />
        <div
          className="absolute top-[28%] right-[8%] w-[40%] h-[40%] bg-[#CCF224] rounded-full blur-[150px] opacity-[0.06] animate-pulse motion-reduce:animate-none"
          style={{ animationDuration: '11s' }}
        />
        <div className="absolute top-[10%] left-[32%] w-[30%] h-[30%] bg-[#073A79] rounded-full blur-[110px] opacity-40" />
      </div>

      <header className="relative z-10 flex items-center justify-between gap-4 px-4 md:px-8 h-20 shrink-0">
        <Link to="/login" className="flex items-center" aria-label="Wechsel">
          <WechselLogo size="md" showTagline />
        </Link>
        {/* Nome do agente no topo: é a primeira coisa que a pessoa lê ao entrar. */}
        <div className="hidden md:flex flex-col items-end leading-tight text-right">
          <span className="font-display text-[13px] font-semibold text-white/85">{AGENT_NAME}</span>
          <span className="text-[11px] text-white/35">{AGENT_TAGLINE}</span>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md animate-slide-up-fade">{children}</div>
      </main>

      <footer className="relative z-10 py-6 text-center text-xs text-white/25">
        © {new Date().getFullYear()} Wechsel · soluções integradas
      </footer>
    </div>
  )
}
