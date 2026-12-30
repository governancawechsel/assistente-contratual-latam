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
 * O boneco vive dentro de um **disco de 104 px**. Motivos:
 *   · dá a ele um "assento" visual — antes flutuava solto sobre o azul e
 *     parecia colado por acidente ao lado do texto;
 *   · cria contraste local: rosto claro e camisa escura ficam legíveis tanto
 *     sobre o fundo quanto sobre respostas com tabela;
 *   · amarra o boneco à identidade da marca, sem inventar cor nova.
 *
 * PROPORÇÃO — O ERRO DAS DUAS PRIMEIRAS TENTATIVAS
 *   · 1ª: disco a 25–45% de opacidade. Sobre o fundo #022955 dava ~(3,45,88),
 *     quase igual ao fundo. Existia no DOM, invisível na tela.
 *   · 2ª: disco de 80 px com o boneco de 64x68 ocupando quase tudo. O disco
 *     aparecia, mas só como uma fatia fina em volta — lia como um anel, não
 *     como um círculo de fundo.
 *
 * Nesta versão a proporção é **88 px de disco para 56 px de boneco**: sobra
 * ~16 px de disco em cada lado, o que faz o círculo ser lido como círculo. O
 * boneco fica apoiado na base (não centralizado), porque um personagem em pé
 * dentro de um círculo precisa "pisar" nele para parecer natural.
 *
 * CONTRASTE: o disco é sólido, gradiente #145C9E (topo) → #0B3A6B (base), com
 * anel ciano de 1,5 px a 55%. Medido no navegador: ~(18,88,153) no interior
 * contra (2,41,85) do fundo — ~70 pontos de diferença, visível sem gritar.
 * Sombra externa suave de 24 px separa o disco da página.
 *
 * TAMANHO DO BONECO: 56 px de largura (reduzido de 68 px, pedido do dono). A
 * arte nativa é 92x98, então o navegador REDUZ — rosto, óculos e barba ficam
 * nítidos em tela retina. Menor que ~52 px vira mancha.
 *
 * ANIMAÇÕES POR ESTADO:
 *   · pensando  → o disco pulsa devagar e o boneco balança de leve, como quem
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

/** Diâmetro do disco de fundo, em px. Ver PROPORÇÃO acima. */
const DISCO = 88

/** Largura do boneco, em px. Ver TAMANHO DO BONECO acima. */
const LARGURA = 56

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
      {/* O disco. `aria-hidden` porque é decoração — quem usa leitor de tela
          recebe só o alt da imagem.
          Não baixe a opacidade daqui sem medir de novo contra o fundo: foi
          exatamente isso que deixou o disco invisível na primeira versão. */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 rounded-full',
          'bg-gradient-to-b from-[#145C9E] to-[#0B3A6B]',
          'ring-[1.5px] ring-inset ring-[#14CDD7]/55',
          'shadow-[0_2px_24px_rgba(2,25,54,0.55)]',
          pensando && 'liminha-halo',
        )}
      />

      {/* O boneco, apoiado na base do disco (não centralizado): personagem em pé
          "pisa" no círculo, é o que parece natural. */}
      <img
        src={liminhaAvatar}
        alt={liminhaAvatarAlt}
        width={LARGURA}
        height={Math.round((LARGURA * 98) / 92)}
        loading="eager"
        decoding="async"
        draggable={false}
        className={cn(
          // Centro horizontal por `inset-x-0 mx-auto` (não por translate): as
          // animações usam `transform`, que apagaria um translate-x e jogaria a
          // foto para fora do centro.
          'absolute bottom-[3px] inset-x-0 mx-auto h-auto',
          pensando && 'liminha-think',
          estado === 'joinha' && 'liminha-pop',
        )}
        style={{ width: LARGURA }}
      />
    </div>
  )
}
