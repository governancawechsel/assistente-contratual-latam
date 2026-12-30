import { liminhaAvatar, liminhaAvatarAlt } from '@/lib/liminha'
import { MASCOT_NAME } from '@/lib/agentIdentity'
import { cn } from '@/lib/utils'

/**
 * Liminha ao lado das respostas do agente, como quem está respondendo.
 *
 * ATENÇÃO AOS DOIS NOMES: o AGENTE é o **ACL**; o BONECO é o **Liminha**.
 * O `alt` e o `title` falam do Liminha — nunca escreva "ACL" neles.
 *
 * CÍRCULO DE FUNDO
 * O boneco vive dentro de um disco de 92 px, com degradê azul da marca e anel
 * ciano fino. O disco dá a ele um "assento" visual e garante contraste do rosto
 * claro e da camisa escura contra o fundo da página.
 *
 * A "MANCHA ESCURA" — CAUSA E CORREÇÃO (30/12)
 * A mancha atrás do boneco **não estava na imagem**: era um `box-shadow` escuro
 * (`rgba(2,25,54,0.55)`, 24 px de raio) que eu havia aplicado no disco para
 * "separar do fundo". Sobre o azul do site ele lia como um borrão sujo em volta
 * do círculo, e o dono pediu para remover.
 *
 * A correção é não usar sombra escura nenhuma. A separação do disco vem do
 * próprio anel ciano de 1 px, que já dá o contorno necessário. Um brilho claro
 * muito suave (ciano a 6%, 18 px) opcionalmente ajuda em telas escuras, mas
 * **nenhuma sombra preta** — foi ela que virou mancha.
 *
 * CENTRALIZAÇÃO
 * Antes o boneco era posicionado por `absolute bottom-[3px] left-1/2` e ajustes
 * de translate. Qualquer `transform` vindo das animações (balanço, pop) apagava
 * esse translate e jogava o boneco para fora do centro — era o desalinhamento
 * que o dono viu.
 *
 * Agora o posicionamento é por **flex**: o disco é um `flex items-center
 * justify-center` e a imagem é o item, sem `absolute` e sem translate. Assim o
 * centro é resolvido pelo layout, e as animações podem mexer no `transform` à
 * vontade (elas giram e escalam em torno do próprio centro da imagem) sem
 * deslocar nada. `transform-origin` fica no centro.
 *
 * TAMANHO DO BONECO: 60 px de largura. A arte nativa é 92x98, então o navegador
 * REDUZ — rosto, óculos e barba ficam nítidos em tela retina. Menor que ~52 px
 * vira mancha; maior que ~72 px começa a competir com o texto da resposta.
 *
 * ANIMAÇÕES POR ESTADO:
 *   · pensando  → balanço leve + halo ciano respirando devagar, como quem
 *                 ajusta o óculos e pensa. É o estado enquanto o agente escreve.
 *   · notebook  → parado. Primeira resposta da conversa: acabou de digitar.
 *   · joinha    → um "pop" único de 620 ms ao chegar, depois parado.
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
const DISCO = 92

/** Largura do boneco, em px. Ver TAMANHO DO BONECO acima. */
const LARGURA = 60

const TITULOS: Record<EstadoLiminha, string> = {
  pensando: `${MASCOT_NAME} está pensando…`,
  notebook: `${MASCOT_NAME} acabou de responder`,
  joinha: `${MASCOT_NAME} respondeu`,
}

export function LiminhaAvatar({ estado, className }: LiminhaAvatarProps) {
  const pensando = estado === 'pensando'

  return (
    <div
      // `flex items-center justify-center`: o centro do boneco é resolvido pelo
      // layout, não por translate. Ver CENTRALIZAÇÃO no comentário acima.
      className={cn(
        'relative mt-0.5 flex shrink-0 select-none items-center justify-center',
        className,
      )}
      style={{ width: DISCO, height: DISCO }}
      title={TITULOS[estado]}
    >
      {/* O disco. `aria-hidden` porque é decoração — quem usa leitor de tela
          recebe só o alt da imagem.
          SEM sombra escura: ver "A MANCHA ESCURA" acima. O contorno é o anel. */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 rounded-full',
          'bg-gradient-to-b from-[#145C9E] to-[#0B3A6B]',
          'ring-1 ring-inset ring-[#14CDD7]/45',
          pensando && 'liminha-halo',
        )}
      />

      {/* O boneco, centralizado pelo flex. As animações mexem no `transform`,
          que aqui é seguro: não há translate de posicionamento para apagar. */}
      <img
        src={liminhaAvatar}
        alt={liminhaAvatarAlt}
        width={LARGURA}
        height={Math.round((LARGURA * 98) / 92)}
        loading="eager"
        decoding="async"
        draggable={false}
        className={cn(
          'relative block h-auto',
          pensando && 'liminha-think',
          estado === 'joinha' && 'liminha-pop',
        )}
        style={{ width: LARGURA }}
      />
    </div>
  )
}
