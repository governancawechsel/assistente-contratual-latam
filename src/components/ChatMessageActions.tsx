import { useEffect, useState } from 'react'
import { Check, Copy, Pencil } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface ChatMessageActionsProps {
  /** Texto completo da mensagem copiado para a área de transferência. */
  copyText: string
  /** Só é passado na última mensagem enviada pelo usuário. */
  onEdit?: () => void
}

/**
 * Ações discretas de cada mensagem: copiar (sempre) e editar (só no último prompt).
 * Ficam invisíveis até o hover/foco e aparecem sempre em telas de toque.
 */
export function ChatMessageActions({ copyText, onEdit }: ChatMessageActionsProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(copyText)
      setCopied(true)
    } catch {
      toast.error('Não foi possível copiar a mensagem.')
    }
  }

  const buttonClass =
    'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-white/50 hover:text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14CDD7]/60 transition-colors motion-reduce:transition-none'

  return (
    <div
      className={cn(
        'flex items-center gap-1 transition-opacity motion-reduce:transition-none',
        'md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100',
      )}
    >
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? 'Mensagem copiada' : 'Copiar mensagem'}
        className={buttonClass}
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-[#14CDD7]" aria-hidden="true" />
        ) : (
          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
        )}
        <span aria-hidden="true">{copied ? 'Copiado' : 'Copiar'}</span>
      </button>
      {onEdit && (
        <button type="button" onClick={onEdit} aria-label="Editar mensagem" className={buttonClass}>
          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          <span aria-hidden="true">Editar</span>
        </button>
      )}
    </div>
  )
}
