import { useEffect, useState } from 'react'
import { X, Sparkles } from 'lucide-react'
import { funkoAvatar, funkoAvatarAlt } from '@/lib/avatar'
import { cn } from '@/lib/utils'

/**
 * Bonequinho do assistente no canto inferior DIREITO, em busto.
 *
 * O arquivo é um WebP animado de dois quadros: fica com o polegar para cima e,
 * de tempos em tempos, leva a mão ao rosto e ajusta os óculos.
 * A imagem é 191×192 (maior que o tamanho de exibição) para ficar nítida em
 * telas de alta densidade, e usa `image-rendering` padrão, sem corte.
 */
export function AssistantMascot() {
  const [open, setOpen] = useState(true)
  const [hint, setHint] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const show = window.setTimeout(() => setHint(true), 2000)
    const hide = window.setTimeout(() => setHint(false), 9500)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [])

  if (!open) return null

  return (
    <div className="pointer-events-none fixed bottom-4 right-3 z-40 sm:bottom-6 sm:right-5">
      <div className="group relative flex items-end gap-2">
        {/* Balão — à esquerda do bonequinho, que encosta na borda direita */}
        <div
          className={cn(
            'pointer-events-auto mb-14 max-w-[176px] rounded-2xl rounded-br-sm border border-[#14CDD7]/25 bg-[#073A79]/95 px-3.5 py-2.5 text-xs leading-snug text-white/85 shadow-xl shadow-black/40 backdrop-blur-md transition-all duration-500',
            hint ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0',
          )}
        >
          <Sparkles className="mr-1 mb-0.5 inline w-3 h-3 text-[#CCF224]" />
          Posso consultar o contrato para você.
        </div>

        {/* Bonequinho em busto */}
        <button
          type="button"
          onClick={() => setHint((v) => !v)}
          aria-label={funkoAvatarAlt}
          className="pointer-events-auto relative block rounded-2xl outline-none transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#14CDD7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#001336] animate-mascot-float motion-reduce:animate-none"
        >
          <span
            aria-hidden="true"
            className="absolute -inset-3 -z-10 rounded-full bg-[#14CDD7]/20 blur-2xl animate-mascot-glow motion-reduce:animate-none"
          />
          <img
            src={funkoAvatar}
            alt={funkoAvatarAlt}
            width={258}
            height={260}
            loading="eager"
            decoding="async"
            className="select-none drop-shadow-[0_12px_26px_rgba(0,0,0,0.6)]"
            style={{ height: '150px', width: 'auto' }}
            draggable={false}
          />
        </button>

        {/* Fechar */}
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Ocultar bonequinho"
          className="pointer-events-auto absolute right-0 -top-2 grid h-6 w-6 place-items-center rounded-full border border-white/15 bg-[#001336]/80 text-white/50 opacity-0 backdrop-blur transition-opacity hover:text-white group-hover:opacity-100 focus-visible:opacity-100"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  )
}
