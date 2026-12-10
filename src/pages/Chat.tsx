import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { ChatInput } from '@/components/ChatInput'
import { ChatMessage } from '@/components/ChatMessage'
import { useAuth } from '@/hooks/use-auth'
import { listMessages, sendAgentMessage, type Conversation } from '@/services/conversations'
import type { DisplayMessage } from '@/lib/skipAi'
import { toast } from 'sonner'
import pb from '@/lib/pocketbase/client'

export default function Chat() {
  // A rota é /chat/:id — o parâmetro é "id", não "conversationId".
  const { id: conversationId } = useParams<{ id: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { pocketbaseIdentity } = useAuth()
  const navigate = useNavigate()
  const draft = searchParams.get('draft') ?? ''

  const [messages, setMessages] = useState<DisplayMessage[]>([])
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [loading, setLoading] = useState(true)
  const [streaming, setStreaming] = useState(false)
  const [streamText, setStreamText] = useState('')
  const [input, setInput] = useState(draft)
  const abortRef = useRef<AbortController | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  const isNew = !conversationId || conversationId === 'nova'

  // Carrega a conversa aberta (mensagens persistidas no PocketBase).
  useEffect(() => {
    let cancelled = false
    setConversation(null)
    setMessages([])
    setStreamText('')

    if (isNew || !pocketbaseIdentity) {
      setLoading(false)
      return
    }

    setLoading(true)
    Promise.all([
      listMessages(conversationId!),
      pb
        .collection('chat_conversations')
        .getOne<Conversation>(conversationId!)
        .catch(() => null),
    ])
      .then(([msgs, conv]) => {
        if (cancelled) return
        setMessages(msgs)
        setConversation(conv)
        setLoading(false)
      })
      .catch(() => {
        if (cancelled) return
        setLoading(false)
        toast.error('Não foi possível carregar esta conversa.')
      })

    return () => {
      cancelled = true
    }
  }, [conversationId, isNew, pocketbaseIdentity?.pbUserId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, streamText])

  const handleSend = useCallback(async () => {
    const text = input.trim()
    if (!text || streaming || !pocketbaseIdentity) return

    const localId = `local-${Date.now()}`
    if (draft) setSearchParams({}, { replace: true })
    setMessages((prev) => [
      ...prev,
      { id: localId, role: 'user', content: text, created: new Date().toISOString() },
    ])
    setInput('')
    setStreaming(true)
    setStreamText('')
    abortRef.current = new AbortController()

    try {
      const result = await sendAgentMessage({
        message: text,
        conversation,
        pbUserId: pocketbaseIdentity.pbUserId,
        onChunk: (_delta, acc) => setStreamText(acc),
        signal: abortRef.current.signal,
      })
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== localId),
        { id: 'user-final', role: 'user', content: text, created: new Date().toISOString() },
        {
          id: 'assistant-final',
          role: 'assistant',
          content: result.assistantContent,
          created: new Date().toISOString(),
        },
      ])
      setConversation(result.conversation)
      if (isNew) navigate(`/chat/${result.conversation.id}`, { replace: true })
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== localId))
      setInput(text) // devolve o texto para o usuário reenviar
      const message =
        err instanceof Error ? err.message : 'Falha ao consultar o assistente. Tente novamente.'
      toast.error(message)
    } finally {
      setStreaming(false)
      setStreamText('')
      abortRef.current = null
    }
  }, [input, streaming, pocketbaseIdentity, conversation, navigate, isNew, setSearchParams])

  const handleStop = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  const showEmptyState = !loading && messages.length === 0 && !streaming

  return (
    <div className="flex flex-col h-full relative">
      <div className="flex-1 overflow-y-auto px-4 md:px-8 pb-60 pt-6">
        <div className="max-w-3xl mx-auto space-y-8">
          {loading && (
            <div
              className="space-y-4 animate-pulse"
              aria-busy="true"
              aria-label="Carregando conversa"
            >
              <div className="h-12 w-2/3 rounded-2xl bg-white/5" />
              <div className="h-24 w-full rounded-2xl bg-white/5" />
            </div>
          )}

          {showEmptyState && (
            <div className="text-center text-white/40 pt-20 space-y-2">
              <p className="text-white/60 font-medium">Nova conversa</p>
              <p className="text-sm">
                Envie a primeira mensagem — ela aparece no histórico da barra esquerda.
              </p>
            </div>
          )}

          {messages.map((message) => (
            <ChatMessage key={message.id} role={message.role} content={message.content} />
          ))}

          {streaming && (
            <ChatMessage
              role="assistant"
              content={streamText || '…'}
              streaming
              className={streamText ? '' : 'opacity-50'}
            />
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 px-4 md:px-8 pt-10 pb-5 md:pb-7 bg-gradient-to-t from-[#001336] via-[#001336]/95 to-transparent pointer-events-none">
        <div className="max-w-3xl mx-auto relative pointer-events-auto">
          <ChatInput
            className="shadow-2xl shadow-black/40"
            value={input}
            onValueChange={setInput}
            onSend={handleSend}
            streaming={streaming}
            onStop={handleStop}
          />
          <p className="text-center text-[11px] text-white/30 mt-3 font-medium tracking-wide">
            Respostas baseadas no contrato e anexos, com apoio de fontes públicas para temas gerais.
            Confirme informações sensíveis na fonte.
          </p>
        </div>
      </div>
    </div>
  )
}
