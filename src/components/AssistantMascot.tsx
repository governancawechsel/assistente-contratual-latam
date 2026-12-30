import { useEffect, useState } from 'react'
import { X, Sparkles } from 'lucide-react'
import { funkoAvatar, funkoAvatarAlt } from '@/lib/avatar'
import { AGENT_HINT, AGENT_NAME, AGENT_SHORT } from '@/lib/agentIdentity'
import { cn } from '@/lib/utils'

/**
 * Bonequinho do assistente no canto inferior esquerdo.
 * Flutua suavemente, tem halo pulsante e reage ao ponteiro. Pode ser
 * dispensado; volta a aparecer no próximo carregamento.
 *
 * O balão mostra o nome do agente e, em seguida, o convite — assim o
 * bonequinho deixa de ser um enfeite e passa a identificar quem responde.
 */
export function AssistantMascot({ offsetForSidebar = false }: { offsetForSidebar?: boolean }) {
  const [open, setOpen] = useState(true)
  const [hint, setHint] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const show = window.setTimeout(() => setHint(true), 2000)
    const hide = window.setTimeout(() => setHint(false), 9000)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [])

  if (!open) return null

  return (
    <div
      className={cn(
        'pointer-events-none fixed bottom-4 left-3 z-50 sm:bottom-6 sm:left-5',
        offsetForSidebar && 'md:left-[17.5rem]',
      )}
    >
      <div className="group relative flex items-end gap-2">
        {/* Balão */}
        <div
          className={cn(
            'pointer-events-auto mb-9 max-w-[196px] rounded-2xl rounded-bl-sm border border-[#14CDD7]/25 bg-[#073A79]/90 px-3.5 py-2.5 text-xs leading-snug text-white/85 shadow-xl shadow-black/40 backdrop-blur-md transition-all duration-500',
            hint ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0',
          )}
        >
          <span className="mb-0.5 block font-display text-[11px] font-semibold tracking-wide text-[#7FE7EE]">
            {AGENT_SHORT}
          </span>
          <Sparkles className="mr-1 mb-0.5 inline w-3 h-3 text-[#CCF224]" />
          {AGENT_HINT}
        </div>

        {/* Bonequinho */}
        <button
          type="button"
          onClick={() => setHint((v) => !v)}
          aria-label={`${AGENT_NAME} — ${funkoAvatarAlt}`}
          title={AGENT_NAME}
          className="pointer-events-auto relative block rounded-2xl outline-none transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#14CDD7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#001336] animate-mascot-float motion-reduce:animate-none"
        >
          <span
            aria-hidden="true"
            className="absolute -inset-3 -z-10 rounded-full bg-[#14CDD7]/20 blur-2xl animate-mascot-glow motion-reduce:animate-none"
          />
          <img
            src={funkoAvatar}
            alt={AGENT_NAME}
            width={80}
            height={150}
            loading="lazy"
            decoding="async"
            className="h-[92px] w-auto select-none drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)] sm:h-[112px]"
            draggable={false}
          />
        </button>

        {/* Fechar */}
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Ocultar bonequinho"
          className="pointer-events-auto absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full border border-white/15 bg-[#001336]/80 text-white/50 opacity-0 backdrop-blur transition-opacity hover:text-white group-hover:opacity-100 focus-visible:opacity-100"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  )
}
