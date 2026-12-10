import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { WechselMark } from '@/components/WechselLogo'
import { MarkdownContent } from '@/components/MarkdownContent'
import { useAuth } from '@/hooks/use-auth'
import { getUserInitials } from '@/lib/auth-service'
import { cn } from '@/lib/utils'

interface ChatMessageProps {
  role: 'user' | 'assistant'
  content: string | React.ReactNode
  className?: string
}

export function ChatMessage({ role, content, className }: ChatMessageProps) {
  const { user } = useAuth()
  const isUser = role === 'user'

  return (
    <div
      className={cn(
        'flex w-full gap-4 max-w-4xl animate-slide-up-fade',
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
          'flex flex-col gap-2 min-w-0',
          isUser ? 'items-end max-w-[85%] md:max-w-[75%]' : 'items-start max-w-[calc(100%-3rem)]',
        )}
      >
        <div
          className={cn(
            'rounded-2xl text-[15px] leading-relaxed',
            isUser
              ? 'px-5 py-3.5 bg-[#073A79]/45 border border-[#14CDD7]/20 rounded-tr-sm text-white'
              : 'px-1 py-0.5 bg-transparent text-white/90 w-full',
          )}
        >
          {typeof content === 'string' ? (
            isUser ? (
              <p className="whitespace-pre-wrap break-words">{content}</p>
            ) : (
              <MarkdownContent content={content} />
            )
          ) : (
            content
          )}
        </div>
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
