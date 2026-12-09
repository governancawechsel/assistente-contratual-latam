import { useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Paperclip, BookOpen, ChevronUp, ArrowUp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ChatInputProps {
  className?: string
  focused?: boolean
}

export function ChatInput({ className, focused }: ChatInputProps) {
  const [text, setText] = useState('')

  return (
    <div
      className={cn(
        'relative rounded-[24px] overflow-hidden transition-all duration-300 ease-out flex flex-col',
        'bg-[#073A79]/20 backdrop-blur-xl border border-[#14CDD7]/15 shadow-brand',
        focused && 'ring-1 ring-[#14CDD7]/40 border-[#14CDD7]/30',
        className,
      )}
    >
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="min-h-[80px] bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 resize-none text-white placeholder:text-white/35 text-base md:text-lg px-6 pt-5 pb-2"
        placeholder="Pergunte sobre o escopo técnico do contrato…"
      />

      <div className="flex items-center justify-between gap-2 px-4 pb-4">
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#14CDD7]/70">
          <BookOpen className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Contrato + anexos</span>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Anexar arquivo"
            className="w-8 h-8 rounded-full text-white/45 hover:text-white hover:bg-white/10"
          >
            <Paperclip className="w-4 h-4" />
          </Button>
          <Button
            variant="default"
            size="icon"
            aria-label="Enviar"
            className="w-9 h-9 rounded-full bg-[#14CDD7] hover:bg-[#3ADAE2] text-[#001336] ml-1 transition-all duration-200 shadow-lg shadow-[#14CDD7]/25 disabled:opacity-50"
          >
            {text.trim().length > 0 ? (
              <ArrowUp className="w-4 h-4 animate-in fade-in zoom-in duration-200" />
            ) : (
              <ChevronUp className="w-4 h-4 animate-in fade-in zoom-in duration-200" />
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
