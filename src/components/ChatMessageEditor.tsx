import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'

interface ChatMessageEditorProps {
  value: string
  onValueChange: (value: string) => void
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Campo de edição que substitui a bolha do último prompt.
 * Ctrl/⌘+Enter confirma, Esc cancela.
 */
export function ChatMessageEditor({
  value,
  onValueChange,
  onConfirm,
  onCancel,
}: ChatMessageEditorProps) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
  }, [])

  return (
    <div className="flex w-full min-w-[min(100%,20rem)] flex-col gap-3">
      <label htmlFor="chat-edit-message" className="sr-only">
        Editar mensagem
      </label>
      <textarea
        id="chat-edit-message"
        ref={ref}
        value={value}
        rows={3}
        autoComplete="off"
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault()
            onCancel()
          } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault()
            onConfirm()
          }
        }}
        className="w-full resize-none rounded-xl bg-[#001336]/60 border border-[#14CDD7]/30 px-3 py-2 text-[15px] leading-relaxed text-white placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14CDD7]/60"
      />
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          className="text-white/70 hover:text-white"
        >
          Cancelar
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={onConfirm}
          disabled={!value.trim()}
          className="bg-[#073A79] text-white hover:bg-[#073A79]/80"
        >
          Confirmar
        </Button>
      </div>
    </div>
  )
}
