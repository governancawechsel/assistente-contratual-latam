import { useRef, useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Paperclip, BookOpen, ChevronUp, ArrowUp, Square, X, FileText, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatarTamanho, validarArquivo, type Attachment } from '@/services/attachments'

interface ChatInputProps {
  className?: string
  focused?: boolean
  /** Estado controlado opcional — usado por Index (nova conversa) e Chat. */
  value?: string
  onValueChange?: (value: string) => void
  onSend?: () => void
  disabled?: boolean
  /** Em envio: o botão vira "parar" e chama onStop. */
  streaming?: boolean
  onStop?: () => void
  /** Anexos já convertidos pelo servidor, presos a esta mensagem. */
  anexos?: Attachment[]
  /** Envia um arquivo ao servidor. Devolve o anexo convertido. */
  onAnexar?: (file: File) => Promise<Attachment | null>
  onRemoverAnexo?: (id: string) => void
  /** Erro de anexo (formato, tamanho, PDF sem texto) — mostrado abaixo do campo. */
  erroAnexo?: string | null
}

export function ChatInput({
  className,
  focused,
  value,
  onValueChange,
  onSend,
  disabled,
  streaming,
  onStop,
  anexos,
  onAnexar,
  onRemoverAnexo,
  erroAnexo,
}: ChatInputProps) {
  const [internalText, setInternalText] = useState('')
  const [enviandoAnexo, setEnviandoAnexo] = useState(false)
  const [erroLocal, setErroLocal] = useState<string | null>(null)
  const inputFileRef = useRef<HTMLInputElement>(null)

  const isControlled = value !== undefined && onValueChange !== undefined
  const text = isControlled ? value : internalText
  const setText = (next: string) => {
    if (isControlled) onValueChange(next)
    else setInternalText(next)
  }

  const lista = anexos ?? []
  const podeAnexar = !!onAnexar && !disabled && !streaming
  const canSend = !disabled && (text.trim().length > 0 || lista.length > 0) && !enviandoAnexo

  async function handleArquivos(files: FileList | null) {
    if (!files || files.length === 0 || !onAnexar) return
    setErroLocal(null)
    const escolhidos = Array.from(files).slice(0, 3)
    for (const file of escolhidos) {
      const problema = validarArquivo(file)
      if (problema) {
        setErroLocal(problema)
        continue
      }
      setEnviandoAnexo(true)
      try {
        await onAnexar(file)
      } catch (err) {
        setErroLocal(err instanceof Error ? err.message : 'Não foi possível anexar este arquivo.')
      } finally {
        setEnviandoAnexo(false)
      }
    }
    if (inputFileRef.current) inputFileRef.current.value = ''
  }

  const mensagemErro = erroLocal || erroAnexo || null

  return (
    <div
      className={cn(
        'relative rounded-[24px] overflow-hidden transition-all duration-300 ease-out flex flex-col',
        'bg-[#073A79]/20 backdrop-blur-xl border border-[#14CDD7]/15 shadow-brand',
        focused && 'ring-1 ring-[#14CDD7]/40 border-[#14CDD7]/30',
        className,
      )}
    >
      {lista.length > 0 && (
        <div className="flex flex-wrap gap-2 px-4 pt-4">
          {lista.map((anexo) => (
            <div
              key={anexo.id}
              className="group/att flex items-start gap-2 max-w-[260px] rounded-xl border border-[#14CDD7]/25 bg-[#14CDD7]/10 px-3 py-2"
            >
              <FileText className="w-4 h-4 text-[#7FE7EE] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs text-white/90 truncate" title={anexo.nome}>
                  {anexo.nome}
                </p>
                <p className="text-[10px] text-white/45">
                  {formatarTamanho(anexo.tamanho)}
                  {anexo.truncado ? ' · texto parcial' : ''}
                </p>
              </div>
              {onRemoverAnexo && !streaming && (
                <button
                  type="button"
                  aria-label={`Remover ${anexo.nome}`}
                  title="Remover anexo"
                  onClick={() => onRemoverAnexo(anexo.id)}
                  className="p-0.5 rounded text-white/40 hover:text-[#FF7A85] hover:bg-white/10 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            if (streaming) return
            if (canSend) onSend?.()
          }
        }}
        disabled={disabled}
        className="min-h-[80px] bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 resize-none text-white placeholder:text-white/35 text-base md:text-lg px-6 pt-5 pb-2"
        placeholder={
          lista.length > 0
            ? 'Pergunte sobre o arquivo anexado…'
            : 'Pergunte sobre o escopo técnico do contrato…'
        }
      />

      {mensagemErro && (
        <p className="px-6 pb-1 text-[11px] text-[#FF9AA2] leading-snug" role="alert">
          {mensagemErro}
        </p>
      )}

      <div className="flex items-center justify-between gap-2 px-4 pb-4">
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#14CDD7]/70">
          <BookOpen className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Contrato + anexos</span>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <input
            ref={inputFileRef}
            type="file"
            multiple
            accept=".pdf,.docx,.xlsx,.pptx,.doc,.xls,.ppt,.txt,.md,.csv,.odt,.ods,.odp,.rtf,.html,.htm,.json,.xml"
            className="hidden"
            onChange={(e) => handleArquivos(e.target.files)}
          />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Anexar arquivo"
            title={podeAnexar ? 'Anexar documento (PDF, DOCX, XLSX, PPTX, TXT)' : undefined}
            disabled={!podeAnexar || enviandoAnexo}
            onClick={() => inputFileRef.current?.click()}
            className="w-8 h-8 rounded-full text-white/45 hover:text-white hover:bg-white/10 disabled:opacity-40"
          >
            {enviandoAnexo ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Paperclip className="w-4 h-4" />
            )}
          </Button>
          {streaming ? (
            <Button
              variant="default"
              size="icon"
              aria-label="Parar resposta"
              onClick={onStop}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 ml-1 transition-all duration-200"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </Button>
          ) : (
            <Button
              variant="default"
              size="icon"
              aria-label="Enviar"
              onClick={() => canSend && onSend?.()}
              disabled={!canSend}
              className="w-9 h-9 rounded-full bg-[#14CDD7] hover:bg-[#3ADAE2] text-[#001336] ml-1 transition-all duration-200 shadow-lg shadow-[#14CDD7]/25 disabled:opacity-50"
            >
              {canSend ? (
                <ArrowUp className="w-4 h-4 animate-in fade-in zoom-in duration-200" />
              ) : (
                <ChevronUp className="w-4 h-4 animate-in fade-in zoom-in duration-200" />
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
