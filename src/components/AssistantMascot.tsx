import { useEffect, useMemo, useState } from 'react'
import { X, Sparkles } from 'lucide-react'
import { liminhaAvatar, liminhaAvatarAlt } from '@/lib/liminha'
import { AGENT_SHORT, MASCOT_GREETING, MASCOT_NAME } from '@/lib/agentIdentity'
import { cn } from '@/lib/utils'

/**
 * Liminha — o bonequinho que apresenta o assistente.
 *
 * OS DOIS NOMES: o AGENTE é o "ACL"; o BONECO é o "Liminha". O balão fala na voz
 * do Liminha e se refere ao agente como ACL. Os nomes vêm de agentIdentity.ts —
 * não repita o texto aqui.
 *
 * POR QUE ESTE DESENHO (30/12): o dono pediu três coisas e cada escolha responde
 * a uma delas.
 *   1. "está muito grande" → o boneco caiu de 150 px para 92 px de largura, e o
 *      balão foi para 208 px de largura máxima com fonte menor. Ocupa menos canto
 *      de tela sem perder legibilidade.
 *   2. "evite a poluição visual" → sumiram o brilho pulsante atrás do boneco
 *      (blur-2xl animado), a sombra pesada e o movimento de flutuação. A imagem
 *      agora é ESTÁTICA (um quadro) e não há animação CSS: nada se mexe sozinho
 *      no canto da tela enquanto a pessoa lê.
 *   3. "diferença do fundo menos brusca" → a imagem tem fundo TRANSPARENTE (ver
 *      src/lib/liminha.ts). Antes vinha um retângulo azul embutido que brigava
 *      com o gradiente do site; agora o boneco assenta em qualquer fundo.
 *
 * POSIÇÃO: `bottom` deixou de ser 12 px e passou a 28/32 px porque o selo
 * "Criado com o Skip" ocupa os últimos ~20 px do canto direito em todas as telas
 * — com 12 px o boneco encostava nele.
 *
 * DICAS: o Liminha diz quem é e depois reveza dicas do que o agente responde —
 * é o onboarding do produto, feito no canto da tela. Uma por vez, com calma.
 * Clicar no boneco abre/fecha o balão; o X esconde o Liminha até recarregar.
 */

/** Dicas do que o ACL responde. A primeira é a apresentação. */
const DICAS = [
  MASCOT_GREETING,
  `Eu ajudo o ${AGENT_SHORT} a responder sobre o escopo do contrato: serviços, SLA e PMOC.`,
  'Pergunte "quais bases ficam em Minas?" — eu trago a lista completa.',
  'Quer o prazo? Pergunte "qual o SLA para atendimento emergencial?".',
  'Posso mostrar o retrato do dia: "quantas OS estão abertas na base SJP?".',
  'Preciso de uma sigla? Pergunte "me passa o cadastro do CNF".',
  'Também localizo documentos: "onde fica o croqui de JJD?".',
]

const INTERVALO_DICA = 7000

export function AssistantMascot() {
  const [open, setOpen] = useState(true)
  const [visivel, setVisivel] = useState(false)
  const [indice, setIndice] = useState(0)

  // Entra suave depois de meio segundo e começa o rodízio das dicas.
  useEffect(() => {
    if (!open) return
    const entra = window.setTimeout(() => setVisivel(true), 500)
    return () => window.clearTimeout(entra)
  }, [open])

  useEffect(() => {
    if (!open || !visivel) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Quem pediu menos movimento fica na primeira dica, sem troca automática.
    if (reduce) return
    const t = window.setInterval(() => {
      setIndice((i) => (i + 1) % DICAS.length)
    }, INTERVALO_DICA)
    return () => window.clearInterval(t)
  }, [open, visivel])

  const dica = useMemo(() => DICAS[indice], [indice])

  if (!open) return null

  return (
    <div className="group pointer-events-none fixed bottom-7 right-3 z-40 sm:bottom-8 sm:right-4">
      <div className="relative flex items-end gap-2">
        {/* Balão — à esquerda do boneco, que encosta na borda direita */}
        <div
          className={cn(
            'pointer-events-auto mb-5 max-w-[208px] rounded-xl rounded-br-sm border border-white/10 bg-[#03102b]/90 px-3 py-2 text-[11px] leading-snug text-white/80 shadow-lg shadow-black/25 backdrop-blur-sm transition-opacity duration-500',
            visivel ? 'opacity-100' : 'opacity-0',
          )}
          role="status"
          aria-live="polite"
        >
          <Sparkles className="mr-1 mb-0.5 inline h-2.5 w-2.5 shrink-0 text-[#CCF224]/80" />
          {dica}
        </div>

        {/* Boneco em busto, estático e sem brilho de fundo */}
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-label={liminhaAvatarAlt}
          title={`${MASCOT_NAME} — dicas do ${AGENT_SHORT}`}
          className="pointer-events-auto block rounded-lg outline-none transition-opacity duration-300 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#14CDD7]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#001336]"
        >
          <img
            src={liminhaAvatar}
            alt={liminhaAvatarAlt}
            width={92}
            height={98}
            loading="lazy"
            decoding="async"
            className="block select-none"
            style={{ width: '92px', height: '98px' }}
            draggable={false}
          />
        </button>

        {/* Fechar — discreto, aparece no hover */}
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={`Ocultar o ${MASCOT_NAME}`}
          className="pointer-events-auto absolute -top-1 right-0 grid h-5 w-5 place-items-center rounded-full border border-white/10 bg-[#001336]/70 text-white/40 opacity-0 backdrop-blur transition-opacity hover:text-white/80 focus-visible:opacity-100 md:group-hover:opacity-100"
        >
          <X className="h-2.5 w-2.5" />
        </button>
      </div>
    </div>
  )
}
