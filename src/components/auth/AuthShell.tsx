import { Link } from 'react-router-dom'
import { WechselLogo } from '@/components/WechselLogo'
import { AGENT_NAME, AGENT_TAGLINE, MASCOT_NAME } from '@/lib/agentIdentity'
import { liminhaAvatar, liminhaAvatarAlt } from '@/lib/liminha'

/**
 * Moldura visual compartilhada por Login, Cadastro e Recuperação de senha.
 * Fundo #001336 com halos nas cores da marca (ciano, violeta, limão).
 *
 * O LIMINHA NAS TELAS DE ENTRADA (30/12)
 * O dono pediu um avatar maior, "interagindo com o usuário", nestas telas. Ele
 * fica ACIMA do cartão, centralizado, a 112 px: é o primeiro rosto que a pessoa
 * vê, antes de digitar a senha. Três coisas fazem ele "conversar" em vez de só
 * posar:
 *
 *   1. ENTRA — sobe 14 px e aparece, uma vez, quando a tela abre (`liminha-enter`).
 *   2. ACENA — depois de entrar, a mão dele cumprimenta em ciclo lento
 *      (`liminha-wave`, 4,5 s com pausa entre os acenos). É o "oi" sem texto.
 *   3. OLHA PARA O FORMULÁRIO — o boneco é o elemento mais alto, e o cartão
 *      vem logo abaixo: o olhar dele cai naturalmente onde a pessoa age.
 *
 * Ao lado do boneco vai uma fala curta do próprio Liminha, quebrando o gelo e
 * deixando claro quem é quem: o BONECO é o Liminha, o AGENTE é o ACL (o nome do
 * agente aparece no topo da moldura, não na fala do boneco).
 *
 * ACESSIBILIDADE: as animações vivem em `prefers-reduced-motion: no-preference`
 * (ver main.css), então quem desliga movimento no sistema vê o boneco parado,
 * sem aceno nem entrada. O `alt` descreve o Liminha para quem usa leitor de tela.
 *
 * NOTA: `MASCOT_NAME` é usado só aqui, para o texto da fala. Nunca troque por
 * AGENT_NAME — são duas coisas diferentes.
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

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 pb-10">
        <div className="w-full max-w-md">
          {/* O Liminha recebe a pessoa antes do formulário. O boneco entra e
              acena; a fala é dele, não do agente. */}
          <div className="flex flex-col items-center gap-2 mb-5 liminha-enter">
            <img
              src={liminhaAvatar}
              alt={liminhaAvatarAlt}
              width={112}
              height={119}
              draggable={false}
              decoding="async"
              className="liminha-wave h-[112px] w-auto drop-shadow-[0_10px_28px_rgba(20,205,215,0.22)] select-none"
            />
            <p className="text-[13px] text-white/55 text-center px-6 leading-snug">
              Oi! Eu sou o <span className="text-[#8FEDF3] font-medium">{MASCOT_NAME}</span>. Eu
              acompanho o {AGENT_NAME.split(':')[0]} nas respostas — entra que eu te mostro.
            </p>
          </div>

          <div className="animate-slide-up-fade">{children}</div>
        </div>
      </main>

      <footer className="relative z-10 py-6 text-center text-xs text-white/25">
        © {new Date().getFullYear()} Wechsel · soluções integradas
      </footer>
    </div>
  )
}
