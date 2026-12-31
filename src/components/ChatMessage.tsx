import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { MarkdownContent } from '@/components/MarkdownContent'
import {
  LiminhaAvatar,
  LARGURA,
  LIMINHA_BORDA_COR,
  type EstadoLiminha,
} from '@/components/LiminhaAvatar'
import { useAuth } from '@/hooks/use-auth'
import { getUserInitials } from '@/lib/auth-service'
import { formatarTamanho, type Attachment } from '@/services/attachments'
import { cn } from '@/lib/utils'
import { FileText } from 'lucide-react'

interface ChatMessageProps {
  role: 'user' | 'assistant'
  content: string | React.ReactNode
  /** Resposta ainda chegando pelo stream (limpa marcadores pendentes). */
  streaming?: boolean
  className?: string
  /** Ações da mensagem (copiar/editar), exibidas abaixo da bolha. */
  actions?: React.ReactNode
  /** Documentos enviados nesta mensagem (só faz sentido na mensagem do usuário). */
  anexos?: Attachment[]
  /**
   * Marca o elemento no DOM (`data-anchor`) para a tela de conversa posicionar
   * a rolagem nele — é assim que a mensagem recém-enviada sobe para o topo.
   */
  anchor?: string
  /**
   * Estado do Liminha nesta resposta. Vem da página de chat, que é quem sabe se
   * o stream ainda está aberto: 'pensando' enquanto o agente processa e
   * 'joinha' quando a resposta chegou. Só vale para mensagens do assistente.
   */
  estadoLiminha?: EstadoLiminha
}

export function ChatMessage({
  role,
  content,
  streaming,
  className,
  actions,
  anexos,
  anchor,
  estadoLiminha = 'joinha',
}: ChatMessageProps) {
  const { user } = useAuth()
  const isUser = role === 'user'
  const lista = anexos ?? []

  return (
    <div
      data-anchor={anchor}
      data-role={role}
      className={cn(
        'group flex w-full gap-4 max-w-4xl animate-slide-up-fade',
        isUser ? 'justify-end' : 'justify-start',
        className,
      )}
    >
      {/* Quem responde é o Liminha: o boneco fica à esquerda da resposta, no
          lugar da antiga marca Wechsel. Antes era o mark da empresa, que não
          dizia nada sobre "quem" estava falando. */}
      {!isUser && <LiminhaAvatar estado={streaming ? 'pensando' : estadoLiminha} />}

      <div
        className={cn(
          'flex min-w-0 flex-col gap-2',
          // Largura reservada ao texto: o disco do Liminha ocupa 80 px (5rem)
          // e o `gap-4` do flex mais 16 px (1rem). Sem descontar os dois, em
          // tela estreita o texto passa por baixo do disco.
          isUser ? 'max-w-[85%] items-end md:max-w-[75%]' : 'max-w-[calc(100%-6rem)] items-start',
        )}
      >
        {lista.length > 0 && (
          <div className="flex flex-col gap-1.5 items-end">
            {lista.map((anexo) => (
              <div
                key={anexo.id}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 max-w-[280px]"
                title={anexo.nome}
              >
                <FileText className="w-4 h-4 text-[#7FE7EE] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-white/85 truncate">{anexo.nome}</p>
                  <p className="text-[10px] text-white/40">
                    {formatarTamanho(anexo.tamanho)}
                    {anexo.truncado ? ' · texto parcial' : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div
          className={cn(
            'rounded-2xl text-[15px] leading-relaxed',
            isUser
              ? 'bg-[#073A79]/45 border border-[#14CDD7]/20 rounded-tr-sm px-5 py-3.5 text-white'
              : 'bg-transparent px-1 py-0.5 text-white/90',
          )}
        >
          {typeof content === 'string' ? (
            content.trim() ? (
              <MarkdownContent content={content} compact={isUser} streaming={streaming} />
            ) : (
              <span className="text-white/45 italic text-sm">Documento enviado</span>
            )
          ) : (
            content
          )}
        </div>
        {actions}
      </div>

      {isUser && (
        <div className="flex-shrink-0 self-start flex items-center justify-center">
          {/* Mesmo tamanho do boneco do Liminha; centralização por flex, sem translate. */}
          {/* Borda azul fina, mesma cor do anel do Liminha (LIMINHA_BORDA_COR). */}
          <Avatar
            className="border"
            style={{ width: LARGURA, height: LARGURA, borderColor: LIMINHA_BORDA_COR }}
          >
            {user?.photo ? <AvatarImage src={user.photo} alt={`Foto de ${user.name}`} /> : null}
            <AvatarFallback className="bg-[#3B118D]/50 text-white text-lg font-semibold">
              {user ? getUserInitials(user.name) : 'EU'}
            </AvatarFallback>
          </Avatar>
        </div>
      )}
    </div>
  )
}
