import { liminhaAvatar, liminhaAvatarAlt } from '@/lib/liminha'
import { liminhaPensando, liminhaPensandoAlt } from '@/lib/liminhaPensando'
import { liminhaNotebook, liminhaNotebookAlt } from '@/lib/liminhaNotebook'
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
 * TRÊS POSES, uma por momento:
 *   · pensando  → mão no queixo e interrogação, enquanto o agente processa
 *   · notebook  → no PC, na PRIMEIRA resposta de cada conversa: ele acabou de
 *                 "digitar" ali, é o que abre a conversa com vida
 *   · joinha    → polegar para cima, nas respostas seguintes
 *
 * O estado vem de fora (`estado`), porque só a página de chat sabe se o stream
 * ainda está aberto. Isso evita o boneco "comemorar" antes da hora.
 *
 * TAMANHO: 40 px de largura. Abaixo de ~36 px o rosto (óculos, barba) vira
 * mancha; acima de ~48 px o boneco compete com o texto e desalinha o topo da
 * resposta. `shrink-0` impede o flex de esmagá-lo quando a resposta tem tabela
 * larga. As três imagens têm proporções diferentes (o pensativo é mais alto, o
 * notebook mais largo), então a largura é fixa e a altura segue — assim o topo
 * do boneco alinha com a primeira linha do texto em qualquer pose.
 *
 * OS NOMES: o AGENTE é o ACL, o BONECO é o Liminha. O `alt` descreve o Liminha;
 * nunca escreva "ACL" no alt da imagem.
 */
export type EstadoLiminha = 'pensando' | 'joinha' | 'notebook'

interface LiminhaAvatarProps {
  estado: EstadoLiminha
  className?: string
}

const IMAGENS: Record<EstadoLiminha, { src: string; alt: string; opacidade: string }> = {
  pensando: {
    src: liminhaPensando,
    alt: liminhaPensandoAlt,
    // Opacidade menor diz "em curso" sem precisar de animação pulsante.
    opacidade: 'opacity-85',
  },
  notebook: { src: liminhaNotebook, alt: liminhaNotebookAlt, opacidade: '' },
  joinha: { src: liminhaAvatar, alt: liminhaAvatarAlt, opacidade: '' },
}

const TITULOS: Record<EstadoLiminha, string> = {
  pensando: `${MASCOT_NAME} está pensando…`,
  notebook: `${MASCOT_NAME} acabou de responder`,
  joinha: `${MASCOT_NAME} respondeu`,
}

export function LiminhaAvatar({ estado, className }: LiminhaAvatarProps) {
  const img = IMAGENS[estado]

  return (
    <div
      className={cn('mt-0.5 w-10 shrink-0 select-none', className)}
      title={TITULOS[estado]}
      aria-hidden="true"
    >
      <img
        src={img.src}
        alt={img.alt}
        width={40}
        loading="lazy"
        decoding="async"
        className={cn('block w-full', img.opacidade)}
        draggable={false}
      />
    </div>
  )
}
