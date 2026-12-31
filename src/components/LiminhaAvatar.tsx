import { LIMINHA_POSES, liminhaPosesAlt, type PoseLiminha } from '@/lib/liminhaPoses'
import { MASCOT_NAME } from '@/lib/agentIdentity'
import { cn } from '@/lib/utils'

/**
 * Liminha ao lado das respostas do agente, na tela de chat.
 *
 * ATENÇÃO AOS DOIS NOMES: o AGENTE é o **ACL**; o BONECO é o **Liminha**.
 * O `alt` e o `title` falam do Liminha — nunca escreva "ACL" neles.
 *
 * ────────────────────────────────────────────────────────────────────────
 * DOIS ESTADOS, E SÓ DOIS (pedido de 31/12)
 * ────────────────────────────────────────────────────────────────────────
 * O dono pediu: "deixe apenas o liminha pensativo quando estiver processando e
 * o liminha fazendo joinha depois da resposta".
 *
 *   1) AGENTE PROCESSANDO → `pensando`, fixo, com o balanço lento.
 *   2) RESPOSTA ENTREGUE  → `joinha`, fixo, com o pulo de chegada.
 *
 * Antes existia uma alternância de 4,2 s entre cinco poses depois da resposta.
 * Foi removida: ela distraía da leitura e não dizia nada que o texto já não
 * dissesse. As outras quatro poses (boa, aponta, notebook, ola) continuam em
 * `liminhaPoses.ts`, prontas, mas **não entram mais no chat**.
 *
 * ── SEM DISCO EM CSS ─────────────────────────────────────────────────────
 * Cada PNG já traz o círculo azul com anel na própria arte, então o que se vê é
 * a imagem inteira, sem camada de fundo. É isso que elimina a "mancha": não há
 * gradiente nem sombra para vazar, porque não há fundo separado.
 *
 * ── TAMANHO ──────────────────────────────────────────────────────────────
 * 60 px. A arte tem 96 px nativos, então o navegador REDUZ e o rosto fica
 * nítido em tela retina. Acima de ~72 px o boneco disputa atenção com o texto;
 * abaixo de ~52 px o rosto vira mancha.
 *
 * ── REGRA DE OURO ────────────────────────────────────────────────────────
 * Nada de `absolute` + `translate` aqui: as animações usam `transform`, que
 * substituiria o translate e descentralizaria o boneco. O centro vem do flex.
 *
 * ── A ARTE DO LOGIN É OUTRA ──────────────────────────────────────────────
 * As telas de entrada usam `liminhaAvatar` (o WebP de `liminha.ts`), por pedido
 * explícito do dono. Este componente não importa nada de `liminha.ts`.
 */

/** Os dois únicos estados do chat. */
export type EstadoLiminha = 'pensando' | 'joinha'

/** Largura de exibição, em px. Ver TAMANHO. */
export const LARGURA = 60

/**
 * Cor da borda azul que circunda o Liminha. Compartilhada com o avatar do
 * usuário no chat, para que os dois usem o mesmo azul. Não é aplicada no
 * Liminha (a borda já vem na arte do PNG); é só o valor de referência.
 */
export const LIMINHA_BORDA_COR = '#14CDD7'

/**
 * Animação de cada estado.
 *
 *   pensando → `.liminha-pensa`: inclinação lenta com pausa, como quem apoia o
 *              queixo e olha para o alto pensando.
 *   joinha   → `.liminha-pop`: um pulo de chegada, uma vez, e para. Ficar
 *              comemorando em loop cansa a vista.
 */
const ANIMACAO: Record<EstadoLiminha, string> = {
  pensando: 'liminha-pensa',
  joinha: 'liminha-pop',
}

const TITULOS: Record<EstadoLiminha, string> = {
  pensando: `${MASCOT_NAME} está pensando…`,
  joinha: `${MASCOT_NAME} respondeu`,
}

interface LiminhaAvatarProps {
  estado: EstadoLiminha
  className?: string
}

export function LiminhaAvatar({ estado, className }: LiminhaAvatarProps) {
  const pose: PoseLiminha = estado

  return (
    <div
      // Centralização por flex; nada de `absolute` + `translate`.
      className={cn('mt-0.5 flex shrink-0 select-none items-center justify-center', className)}
      style={{ width: LARGURA, height: LARGURA }}
      title={TITULOS[estado]}
    >
      <img
        // A `key` faz o React trocar o elemento quando o estado muda, o que
        // reinicia a animação de entrada (o `pop` do joinha, por exemplo).
        key={pose}
        src={LIMINHA_POSES[pose]}
        alt={liminhaPosesAlt[pose]}
        width={LARGURA}
        height={LARGURA}
        loading="eager"
        decoding="async"
        draggable={false}
        className={ANIMACAO[estado]}
        style={{ width: LARGURA, height: LARGURA, display: 'block' }}
      />
    </div>
  )
}
