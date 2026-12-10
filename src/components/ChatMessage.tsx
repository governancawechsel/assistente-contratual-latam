import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { WechselMark } from '@/components/WechselLogo'
import { MarkdownContent } from '@/components/MarkdownContent'
import { useAuth } from '@/hooks/use-auth'
import { getUserInitials } from '@/lib/auth-service'
import { cn } from '@/lib/utils'

interface ChatMessageProps {
  role: 'user' | 'assistant'
  content: string | React.ReactNode
  /** Resposta ainda chegando pelo stream (limpa marcadores pendentes). */
  streaming?: boolean
  className?: string
  /** Ações da mensagem (copiar/editar), exibidas abaixo da bolha. */
  actions?: React.ReactNode
}

export function ChatMessage({ role, content, streaming, className, actions }: ChatMessageProps) {
  const { user } = useAuth()
  const isUser = role === 'user'

  return (
    <div
      className={cn(
        'group flex w-full gap-4 max-w-4xl animate-slide-up-fade',
        isUser ? 'justify-end' : 'justify-start',
        className,
      )}
    >
      {!isUser && (
        <div className="flex-shrink-0 mt-1">
          <div className="w-8 h-8 rounded-lg bg-[#073A79]/40 border border-[#14CDD7]/20 flex items-center justify-center">
            <WechselMark className="w-5 h-5" strokeWidth={22} />
          </div>
        </div>
      )}

      <div
        className={cn(
          'flex min-w-0 flex-col gap-2',
          isUser ? 'max-w-[85%] items-end md:max-w-[75%]' : 'max-w-[calc(100%-3rem)] items-start',
        )}
      >
        <div
          className={cn(
            'rounded-2xl text-[15px] leading-relaxed',
            isUser
              ? 'bg-[#073A79]/45 border border-[#14CDD7]/20 rounded-tr-sm px-5 py-3.5 text-white'
              : 'bg-transparent px-1 py-0.5 text-white/90',
          )}
        >
          {typeof content === 'string' ? (
            <MarkdownContent content={content} compact={isUser} streaming={streaming} />
          ) : (
            content
          )}
        </div>
        {actions}
      </div>

      {isUser && (
        <div className="flex-shrink-0 mt-1">
          <Avatar className="w-8 h-8 border border-white/10">
            {user?.photo ? <AvatarImage src={user.photo} alt={`Foto de ${user.name}`} /> : null}
            <AvatarFallback className="bg-[#3B118D]/50 text-white text-xs">
              {user ? getUserInitials(user.name) : 'EU'}
            </AvatarFallback>
          </Avatar>
        </div>
      )}
    </div>
  )
}
