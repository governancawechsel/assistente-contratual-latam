import { liminhaAvatar, liminhaAvatarAlt } from '@/lib/liminha'
import { liminhaPensando, liminhaPensandoAlt } from '@/lib/liminhaPensando'
import { MASCOT_NAME } from '@/lib/agentIdentity'
import { cn } from '@/lib/utils'

/**
 * Liminha ao lado das respostas do agente, como quem está respondendo.
 *
 * MUDANÇA DE PLANO (30/12): antes ele era um popup fixo no canto da tela, com
 * balão de dicas. O dono pediu para tirar o popup e trazer o boneco para DENTRO
 * da conversa, à esquerda das respostas — visualmente ele "responde" junto com o
 * agente. O balão de dicas saiu; quem fala agora é o texto da resposta.
 *
 * DOIS ESTADOS, e é isso que dá vida ao conjunto:
 *   · pensando → mão no queixo e interrogação, enquanto o agente processa
 *   · joinha   → polegar para cima, quando a resposta chegou
 *
 * O estado vem de fora (`estado`), porque só a página de chat sabe se o stream
 * ainda está aberto. Isso evita o boneco "comemorar" antes da hora.
 *
 * OS NOMES: o AGENTE é o ACL, o BONECO é o Liminha. O `alt` descreve o Liminha;
 * nunca escreva "ACL" no alt da imagem.
 */
export type EstadoLiminha = 'pensando' | 'joinha'

interface LiminhaAvatarProps {
  estado: EstadoLiminha
  className?: string
}

export function LiminhaAvatar({ estado, className }: LiminhaAvatarProps) {
  const pensando = estado === 'pensando'

  return (
    <div
      className={cn('flex-shrink-0 mt-1 select-none', className)}
      title={pensando ? `${MASCOT_NAME} está pensando…` : `${MASCOT_NAME} respondeu`}
      aria-hidden="true"
    >
      {pensando ? (
        // Sem `animate-pulse` no boneco: ele já tem pose própria de espera, e a
        // pulsação deixava a cena nervosa. A opacidade mais baixa diz "em curso".
        <img
          src={liminhaPensando}
          alt={liminhaPensandoAlt}
          width={36}
          height={49}
          loading="lazy"
          decoding="async"
          className="block opacity-80"
          style={{ width: '36px', height: 'auto' }}
          draggable={false}
        />
      ) : (
        <img
          src={liminhaAvatar}
          alt={liminhaAvatarAlt}
          width={36}
          height={38}
          loading="lazy"
          decoding="async"
          className="block"
          style={{ width: '36px', height: 'auto' }}
          draggable={false}
        />
      )}
    </div>
  )
}
