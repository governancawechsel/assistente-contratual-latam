import { liminhaAvatar, liminhaAvatarAlt } from '@/lib/liminha'
import { MASCOT_NAME } from '@/lib/agentIdentity'
import { cn } from '@/lib/utils'

/**
 * Liminha ao lado das respostas do agente, como quem está respondendo.
 *
 * ATENÇÃO AOS DOIS NOMES: o AGENTE é o **ACL**; o BONECO é o **Liminha**.
 * O `alt` e o `title` falam do Liminha — nunca escreva "ACL" neles.
 *
 * CÍRCULO DE FUNDO (30/12, pedido do dono)
 * O boneco agora vive dentro de um **disco** de 80 px, com degradê suave da
 * marca (ciano → violeta) e um anel fino de 1 px. Motivos:
 *   · dá a ele um "assento" visual — antes ele flutuava solto no fundo azul e
 *     parecia colado por acidente ao lado do texto;
 *   · cria contraste local: o rosto (pele clara) e a camisa escura do Liminha
 *     ficam legíveis tanto sobre o fundo quanto sobre respostas com tabela;
 *   · amarra o boneco à identidade, sem inventar uma cor nova.
 *
 * O disco é MAIOR que o desenho, e o boneco fica apoiado na base dele. Nada é
 * cortado: `overflow` fica visível e a imagem entra inteira (64x68) centralizada
 * na horizontal. O disco só aparece nas bordas, em volta.
 *
 * TAMANHO DO BONECO: 64 px de largura (mantido). A arte nativa é 92x98, então
 * em 64 px o navegador REDUZ — o rosto, os óculos e a barba ficam nítidos em
 * tela retina. Menor que ~56 px o rosto vira mancha; maior que ~72 px ele
 * compete com o texto da resposta. O disco leva a área total a 80 px.
 *
 * ANIMAÇÕES POR ESTADO — cada uma conta o que está acontecendo:
 *   · pensando  → o disco pulsa devagar e o boneco balança de leve, como quem
 *                 ajusta o óculos e pensa. É o estado enquanto o agente escreve.
 *   · notebook  → parado. Primeira resposta da conversa: ele acabou de digitar.
 *   · joinha    → um "pop" único de 620 ms ao chegar, depois parado. Comemorar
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

/** Diâmetro do disco de fundo, em px. */
const DISCO = 80

/** Largura do boneco, em px. Ver o comentário de TAMANHO acima. */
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
      style={{ width: DISCO, height: DISCO }}
      title={TITULOS[estado]}
    >
      {/* O disco. Fica atrás do boneco; `aria-hidden` porque é decoração —
          quem usa leitor de tela recebe só o alt da imagem. */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 rounded-full',
          // Degradê diagonal suave: ciano no alto, violeta na base.
          'bg-gradient-to-br from-[#14CDD7]/25 via-[#073A79]/45 to-[#3B118D]/40',
          // Anel fino: separa o disco do fundo sem precisar de sombra.
          'ring-1 ring-inset ring-[#14CDD7]/30',
          pensando && 'liminha-halo',
        )}
      />

      {/* O boneco, apoiado na base do disco. `relative` o coloca acima do disco
          sem precisar de z-index negativo (que o esconderia atrás da bolha). */}
      <img
        src={liminhaAvatar}
        alt={liminhaAvatarAlt}
        width={LARGURA}
        height={Math.round((LARGURA * 98) / 92)}
        loading="eager"
        decoding="async"
        draggable={false}
        className={cn(
          'absolute bottom-0 left-1/2 h-auto -translate-x-1/2',
          pensando && 'liminha-think',
          estado === 'joinha' && 'liminha-pop',
        )}
        style={{ width: LARGURA }}
      />
    </div>
  )
}
