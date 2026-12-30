import { liminhaAvatar, liminhaAvatarAlt } from '@/lib/liminha'
import { MASCOT_NAME } from '@/lib/agentIdentity'
import { cn } from '@/lib/utils'

/**
 * Liminha ao lado das respostas do agente, como quem está respondendo.
 *
 * ATENÇÃO AOS DOIS NOMES: o AGENTE é o **ACL**; o BONECO é o **Liminha**.
 * O `alt` e o `title` falam do Liminha — nunca escreva "ACL" neles.
 *
 * TAMANHO: o dono disse "mal consigo ver". Estava em 40 px de largura; agora
 * são **64 px**. A arte nativa tem 92x98, então em 64 px o navegador reduz (e
 * não amplia): o rosto, os óculos e a barba ficam nítidos, inclusive em tela
 * retina. Acima de ~72 px o boneco começa a competir com o texto da resposta;
 * 64 px é o ponto em que ele é legível sem roubar a atenção do conteúdo.
 *
 * ANIMAÇÕES POR ESTADO — cada uma conta o que está acontecendo:
 *   · pensando  → balanço curto e contínuo (como quem ajusta o óculos e pensa)
 *                 + halo ciano pulsando bem devagar. É o estado enquanto o
 *                 agente escreve.
 *   · notebook  → parado. É a primeira resposta da conversa: ele acabou de
 *                 digitar, olhando para a pessoa.
 *   · joinha    → um "pop" único de 240 ms ao chegar, depois parado. Comemorar
 *                 em loop cansa a vista; a comemoração é o instante.
 *
 * As classes `liminha-*` vivem em `src/main.css` (CSS puro, dentro de
 * `@media (prefers-reduced-motion: no-preference)`), então quem pediu menos
 * movimento no sistema não recebe nenhuma delas.
 */
export type EstadoLiminha = 'pensando' | 'joinha' | 'notebook'

interface LiminhaAvatarProps {
  estado: EstadoLiminha
  className?: string
}

/** Largura de exibição, em px. Ver o comentário de TAMANHO acima. */
const LARGURA = 64

const TITULOS: Record<EstadoLiminha, string> = {
  pensando: `${MASCOT_NAME} está pensando…`,
  notebook: `${MASCOT_NAME} acabou de responder`,
  joinha: `${MASCOT_NAME} respondeu`,
}

export function LiminhaAvatar({ estado, className }: LiminhaAvatarProps) {
  const pensando = estado === 'pensando'

  return (
    <div
      className={cn('relative mt-0.5 shrink-0 select-none', className)}
      style={{ width: LARGURA }}
      title={TITULOS[estado]}
    >
      {/* Halo atrás do boneco enquanto ele pensa: opacidade baixa, só ciano da
          marca. Comunica atividade sem o brilho forte que o dono já pediu para
          evitar no resto da tela. */}
      {pensando && (
        <span
          aria-hidden="true"
          className="liminha-halo pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[88%] w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#14CDD7]/25 blur-xl"
        />
      )}

      <img
        src={liminhaAvatar}
        alt={liminhaAvatarAlt}
        width={LARGURA}
        height={Math.round((LARGURA * 98) / 92)}
        loading="eager"
        decoding="async"
        draggable={false}
        className={cn(
          'block h-auto w-full',
          pensando && 'liminha-think',
          estado === 'joinha' && 'liminha-pop',
        )}
      />
    </div>
  )
}
