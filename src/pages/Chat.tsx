import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { ChatInput } from '@/components/ChatInput'
import { ChatMessage } from '@/components/ChatMessage'
import { ChatMessageActions } from '@/components/ChatMessageActions'
import { ChatMessageEditor } from '@/components/ChatMessageEditor'
import { useAuth } from '@/hooks/use-auth'
import {
  editLastUserMessage,
  listMessages,
  sendAgentMessage,
  type Conversation,
} from '@/services/conversations'
import type { DisplayMessage } from '@/lib/skipAi'
import { stripCitations } from '@/lib/citations'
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
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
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
        onChunk: (_delta, acc) => setStreamText(stripCitations(acc)),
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
      // Recarrega para trocar os ids temporários pelos ids reais persistidos.
      listMessages(result.conversation.id)
        .then(setMessages)
        .catch(() => {})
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

  // Edita o último prompt do usuário: substitui a bolha, descarta a resposta
  // seguinte e regenera a resposta do agente na mesma thread.
  const handleEditConfirm = async () => {
    const text = editText.trim()
    if (!editingId || !text || streaming || !conversation) return
    const snapshot = messages
    const idx = snapshot.findIndex((m) => m.id === editingId)
    if (idx < 0) return
    const edited: DisplayMessage = { ...snapshot[idx], content: text }

    setEditingId(null)
    setEditText('')
    setMessages([...snapshot.slice(0, idx), edited])
    setStreaming(true)
    setStreamText('')
    abortRef.current = new AbortController()

    try {
      const result = await editLastUserMessage({
        conversation,
        newText: text,
        onChunk: (_delta, acc) => setStreamText(stripCitations(acc)),
        signal: abortRef.current.signal,
      })
      setConversation(result.conversation)
      setMessages([
        ...snapshot.slice(0, idx),
        edited,
        {
          id: `assistant-edited-${Date.now()}`,
          role: 'assistant',
          content: result.assistantContent,
          created: new Date().toISOString(),
        },
      ])
      listMessages(result.conversation.id)
        .then(setMessages)
        .catch(() => {})
    } catch (err) {
      setMessages(snapshot) // nada foi alterado no banco se o agente falhou
      const message =
        err instanceof Error ? err.message : 'Falha ao regenerar a resposta. Tente novamente.'
      toast.error(message)
    } finally {
      setStreaming(false)
      setStreamText('')
      abortRef.current = null
    }
  }

  const showEmptyState = !loading && messages.length === 0 && !streaming

  let lastUserIndex = -1
  messages.forEach((m, i) => {
    if (m.role === 'user') lastUserIndex = i
  })
  const canEdit = !!conversation && !isNew && !streaming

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

          {messages.map((message, index) => {
            const isEditing = editingId === message.id
            const isUser = message.role === 'user'
            const editable = isUser && index === lastUserIndex && canEdit
            return (
              <ChatMessage
                key={message.id}
                role={message.role}
                content={
                  isEditing ? (
                    <ChatMessageEditor
                      value={editText}
                      onValueChange={setEditText}
                      onConfirm={handleEditConfirm}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    message.content
                  )
                }
                actions={
                  isEditing ? null : (
                    <ChatMessageActions
                      copyText={message.content}
                      onEdit={
                        editable
                          ? () => {
                              setEditingId(message.id)
                              setEditText(message.content)
                            }
                          : undefined
                      }
                    />
                  )
                }
              />
            )
          })}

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
