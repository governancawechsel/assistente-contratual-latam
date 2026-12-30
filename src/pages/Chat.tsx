import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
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
import {
  descartarAnexo,
  listAttachments,
  marcarAnexosNaMensagem,
  uploadAttachment,
  vincularAnexos,
  type Attachment,
} from '@/services/attachments'
import type { DisplayMessage } from '@/lib/skipAi'
import { stripCitations } from '@/lib/citations'
import { toast } from 'sonner'
import pb from '@/lib/pocketbase/client'

/** Folga entre a pergunta e o topo da área de rolagem. */
const TOPO = 8

export default function Chat() {
  // A rota é /chat/:id — o parâmetro é "id", não "conversationId".
  const { id: conversationId } = useParams<{ id: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { pocketbaseIdentity } = useAuth()
  const navigate = useNavigate()
  const draft = searchParams.get('draft') ?? ''
  const anexosDaUrl = searchParams.get('anexos') ?? ''
  /**
   * `autoenviar=1` vem da tela inicial: lá o Enter (ou a setinha) abre a
   * conversa já com a pergunta, e esta página dispara o envio sozinha. Sem
   * isso o primeiro Enter só navegava e a pessoa precisava enviar de novo.
   */
  const autoenviar = searchParams.get('autoenviar') === '1'

  const [messages, setMessages] = useState<DisplayMessage[]>([])
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [loading, setLoading] = useState(true)
  const [streaming, setStreaming] = useState(false)
  const [streamText, setStreamText] = useState('')
  const [input, setInput] = useState(draft)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  // Anexos presos ao campo (ainda não enviados) e os que já foram usados na conversa.
  const [anexosPendentes, setAnexosPendentes] = useState<Attachment[]>([])
  const [anexosPorMensagem, setAnexosPorMensagem] = useState<Record<string, Attachment[]>>({})
  const [erroAnexo, setErroAnexo] = useState<string | null>(null)
  /**
   * Anexos vindos da tela inicial só ficam prontos quando o carregamento
   * termina. O envio automático espera por isso para não mandar a pergunta
   * sem o documento que a pessoa anexou.
   */
  const [anexosCarregados, setAnexosCarregados] = useState(!anexosDaUrl)
  const autoEnviadoRef = useRef(false)
  const abortRef = useRef<AbortController | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  /**
   * Rolagem ancorada na pergunta.
   *
   * Ao enviar (ou editar) um prompt, a pergunta sobe para o topo da área
   * visível e a resposta cresce abaixo dela. `ancorarPerguntaRef` diz qual
   * comportamento vale agora; `conversaAncoradaRef` guarda em qual conversa a
   * âncora foi pedida, para a navegação de /chat/nova para /chat/:id não
   * desfazer a âncora — e para abrir uma conversa antiga indo direto ao fim.
   */
  const ancorarPerguntaRef = useRef(false)
  const conversaAncoradaRef = useRef<string | null>(null)
  const alinhamentoPendenteRef = useRef(false)

  /**
   * Espaço extra no fim da conversa.
   *
   * A âncora precisa de conteúdo abaixo da pergunta para poder subi-la ao
   * topo. Quando a resposta é curta não existe esse conteúdo, e a pergunta não
   * sobe. A solução é um espaçador — mas ele tem de ser do tamanho EXATO que
   * falta, não da tela inteira: o valor fixo (altura da área visível) deixava
   * centenas de pixels de vazio no fim de toda resposta, com uma barra de
   * rolagem para o nada. Aqui ele é a diferença entre o que a área visível
   * precisa e o que o conteúdo já oferece abaixo da pergunta.
   */
  const [espacoFinal, setEspacoFinal] = useState(0)

  const isNew = !conversationId || conversationId === 'nova'

  /**
   * Mede quanto falta, em pixels, para a última pergunta alcançar o topo.
   *
   * Não usa `scrollHeight`: ele inclui o próprio espaçador, então cada ajuste
   * mudava a medida seguinte e o efeito de layout entrava em loop (erro
   * "Maximum update depth exceeded"). Aqui mede-se só o conteúdo que existe
   * antes do espaçador e o padding inferior do container — valores que não
   * dependem do tamanho do espaçador.
   */
  const calcularEspaco = useCallback((): number => {
    const container = scrollRef.current
    if (!container) return 0
    if (!ancorarPerguntaRef.current) return 0
    const perguntas = container.querySelectorAll<HTMLElement>('[data-role="user"]')
    const ultima = perguntas[perguntas.length - 1]
    if (!ultima) return 0
    const topoContainer = container.getBoundingClientRect().top
    const topoPergunta = ultima.getBoundingClientRect().top
    const alvoNoScroll = topoPergunta - topoContainer + container.scrollTop - TOPO
    // Último conteúdo real, ignorando o espaçador (marcado com aria-hidden).
    const inner = container.firstElementChild as HTMLElement | null
    let ultimoConteudo: Element | null = inner?.lastElementChild ?? null
    if (ultimoConteudo?.getAttribute('aria-hidden') === 'true') {
      ultimoConteudo = ultimoConteudo.previousElementSibling
    }
    const fimDoConteudo = ultimoConteudo
      ? ultimoConteudo.getBoundingClientRect().bottom
      : (inner?.getBoundingClientRect().top ?? topoContainer)
    const baseNoScroll = fimDoConteudo - topoContainer + container.scrollTop
    const paddingInferior = parseFloat(getComputedStyle(container).paddingBottom) || 0
    // O espaçador recebe a margem `space-y-8` (2rem) acima dele; ela também conta.
    const raiz = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
    const margemEspaco = raiz * 2
    // Altura de rolagem que o conteúdo sem espaçador ocupa abaixo da pergunta.
    const abaixo = baseNoScroll + paddingInferior + margemEspaco - alvoNoScroll
    const falta = container.clientHeight - abaixo
    return falta > 0 ? Math.ceil(falta) : 0
  }, [])

  /** Alinha o topo da última pergunta ao topo da área de rolagem. */
  const alinharPergunta = useCallback(() => {
    const container = scrollRef.current
    if (!container) return
    const perguntas = container.querySelectorAll<HTMLElement>('[data-role="user"]')
    const ultima = perguntas[perguntas.length - 1]
    if (!ultima) return
    const topoContainer = container.getBoundingClientRect().top
    const topoPergunta = ultima.getBoundingClientRect().top
    const destino = topoPergunta - topoContainer + container.scrollTop - TOPO
    // Sem animação: o conteúdo muda durante o stream e a animação derivava.
    container.scrollTop = Math.max(0, destino)
  }, [])

  // Carrega a conversa aberta (mensagens persistidas no PocketBase).
  useEffect(() => {
    let cancelled = false
    setConversation(null)
    setMessages([])
    setStreamText('')
    setAnexosPendentes([])
    setAnexosPorMensagem({})
    setErroAnexo(null)

    // Abrir outra conversa volta ao comportamento normal (mostrar o fim).
    if (!isNew && conversaAncoradaRef.current !== conversationId) {
      ancorarPerguntaRef.current = false
      setEspacoFinal(0)
    }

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
      listAttachments(conversationId!).catch(() => [] as Attachment[]),
    ])
      .then(([msgs, conv, anexos]) => {
        if (cancelled) return
        setMessages(msgs)
        setConversation(conv)
        setAnexosPorMensagem(agruparAnexos(anexos))
        setLoading(false)
        // Conversa recém-criada por um envio: realinha a pergunta no topo.
        if (ancorarPerguntaRef.current) alinhamentoPendenteRef.current = true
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

  /**
   * Posiciona a rolagem depois de cada render.
   *
   * - Ancorado na pergunta: calcula o espaçador exato e, quando há um
   *   alinhamento pedido (envio, fim da resposta, carga da conversa), sobe a
   *   pergunta ao topo. Não reage ao texto do stream, senão a tela puxaria o
   *   conteúdo a cada pedaço.
   * - Sem âncora: vai para o fim, como ao retomar um histórico.
   *
   * A ordem importa: primeiro o espaço, depois o alinhamento — se o espaço
   * ainda não estiver aplicado, a pergunta não alcança o topo e a rolagem para
   * no limite.
   */
  useLayoutEffect(() => {
    const container = scrollRef.current
    if (!container) return

    if (!ancorarPerguntaRef.current) {
      if (messages.length > 0) container.scrollTop = container.scrollHeight
      return
    }

    // Sem o espaçador correto, calcula antes de alinhar.
    const necessario = calcularEspaco()
    if (necessario !== espacoFinal) {
      setEspacoFinal(necessario)
      return // o próximo render já terá o espaço e fará o alinhamento
    }

    if (!alinhamentoPendenteRef.current) return
    alinharPergunta()
    alinhamentoPendenteRef.current = false
  }, [messages, streamText, streaming, loading, espacoFinal, alinharPergunta, calcularEspaco])

  // Recalcula o espaçador quando a área muda de tamanho (janela, teclado,
  // painel lateral): sem isso, girar o celular ou redimensionar deixava um
  // vazio do tamanho antigo.
  useEffect(() => {
    const container = scrollRef.current
    if (!container || !ancorarPerguntaRef.current) return
    let raf = 0
    const aoRedimensionar = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const necessario = calcularEspaco()
        if (necessario !== espacoFinal) {
          setEspacoFinal(necessario)
          alinhamentoPendenteRef.current = true
        }
      })
    }
    const observador = new ResizeObserver(aoRedimensionar)
    observador.observe(container)
    return () => {
      cancelAnimationFrame(raf)
      observador.disconnect()
    }
  }, [calcularEspaco, espacoFinal])

  // Anexos escolhidos na página inicial chegam por ?anexos=id,id (a conversa
  // ainda não existia lá). Aqui eles voltam para o campo, prontos para enviar.
  useEffect(() => {
    if (!anexosDaUrl) {
      setAnexosCarregados(true)
      return
    }
    const ids = anexosDaUrl.split(',').filter(Boolean)
    if (ids.length === 0) {
      setAnexosCarregados(true)
      return
    }
    let cancelled = false
    Promise.all(
      ids.map((id) =>
        pb
          .collection('chat_attachments')
          .getOne(id)
          .catch(() => null),
      ),
    )
      .then((regs) => {
        if (cancelled) return
        const encontrados: Attachment[] = regs
          .filter((r) => !!r)
          .map((r) => ({
            id: r!.id,
            nome: String(r!.nome || 'documento'),
            mime: String(r!.mime || ''),
            tamanho: Number(r!.tamanho || 0),
            truncado: !!r!.truncado,
          }))
        if (encontrados.length > 0) setAnexosPendentes(encontrados)
      })
      .finally(() => {
        if (!cancelled) setAnexosCarregados(true)
      })
    return () => {
      cancelled = true
    }
  }, [anexosDaUrl])

  function agruparAnexos(anexos: Attachment[]): Record<string, Attachment[]> {
    const mapa: Record<string, Attachment[]> = {}
    for (const a of anexos) {
      if (!a.message_id) continue
      if (!mapa[a.message_id]) mapa[a.message_id] = []
      mapa[a.message_id].push(a)
    }
    return mapa
  }

  /** Anexa um arquivo: sobe, é convertido no servidor e fica preso ao campo. */
  const handleAnexar = useCallback(
    async (file: File): Promise<Attachment | null> => {
      setErroAnexo(null)
      try {
        const anexo = await uploadAttachment({
          file,
          conversationId: conversation?.id,
        })
        setAnexosPendentes((prev) => [...prev, anexo].slice(0, 3))
        if (anexo.truncado) {
          toast.warning(
            `"${anexo.nome}" é grande: li só o começo do documento. Considere enviar em partes.`,
          )
        }
        return anexo
      } catch (err) {
        setErroAnexo(err instanceof Error ? err.message : 'Não foi possível anexar este arquivo.')
        return null
      }
    },
    [conversation?.id],
  )

  const handleRemoverAnexo = useCallback((id: string) => {
    setAnexosPendentes((prev) => prev.filter((a) => a.id !== id))
    setErroAnexo(null)
    descartarAnexo(id)
  }, [])

  const handleSend = useCallback(async () => {
    const text = input.trim()
    const anexos = anexosPendentes
    if ((!text && anexos.length === 0) || streaming || !pocketbaseIdentity) return

    const localId = `local-${Date.now()}`
    if (draft) setSearchParams({}, { replace: true })
    // A pergunta enviada passa a ser o topo da tela.
    ancorarPerguntaRef.current = true
    conversaAncoradaRef.current = conversation?.id ?? 'nova'
    alinhamentoPendenteRef.current = true
    setMessages((prev) => [
      ...prev,
      { id: localId, role: 'user', content: text, created: new Date().toISOString() },
    ])
    setInput('')
    setAnexosPendentes([])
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
        attachmentIds: anexos.map((a) => a.id),
      })
      // A conversa recém-criada recebe a âncora: ao navegar para /chat/:id o
      // carregamento não deve voltar a rolar para o fim.
      conversaAncoradaRef.current = result.conversation.id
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
        .then((msgs) => {
          setMessages(msgs)
          // A resposta final mudou a altura: realinha a pergunta no topo.
          if (ancorarPerguntaRef.current) alinhamentoPendenteRef.current = true
          // O anexo passa a pertencer à conversa e à mensagem do usuário.
          if (anexos.length > 0) {
            const ids = anexos.map((a) => a.id)
            vincularAnexos(ids, result.conversation.id)
            const msgUsuario = [...msgs].reverse().find((m) => m.role === 'user')
            if (msgUsuario) {
              marcarAnexosNaMensagem(ids, msgUsuario.id)
              setAnexosPorMensagem((prev) => ({
                ...prev,
                [msgUsuario.id]: anexos,
              }))
            }
          }
        })
        .catch(() => {})
      if (isNew) navigate(`/chat/${result.conversation.id}`, { replace: true })
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== localId))
      setInput(text) // devolve o texto para o usuário reenviar
      setAnexosPendentes(anexos) // e os anexos, que continuam válidos
      const message =
        err instanceof Error ? err.message : 'Falha ao consultar o assistente. Tente novamente.'
      toast.error(message)
    } finally {
      setStreaming(false)
      setStreamText('')
      abortRef.current = null
      // O fim do stream troca o texto provisório pela resposta final.
      if (ancorarPerguntaRef.current) alinhamentoPendenteRef.current = true
    }
  }, [
    input,
    anexosPendentes,
    streaming,
    pocketbaseIdentity,
    conversation,
    navigate,
    isNew,
    setSearchParams,
    draft,
  ])

  /**
   * Envio automático da primeira pergunta.
   *
   * A tela inicial manda `autoenviar=1` junto com o texto. Este efeito dispara
   * o envio uma única vez, assim que a sessão está pronta e os anexos (quando
   * houver) chegaram da URL. É o que faz o primeiro Enter valer como envio,
   * em vez de só abrir a conversa com o texto parado no campo.
   */
  useEffect(() => {
    if (!autoenviar || autoEnviadoRef.current) return
    if (!pocketbaseIdentity || streaming || !anexosCarregados) return
    if (!input.trim() && anexosPendentes.length === 0) return
    autoEnviadoRef.current = true
    void handleSend()
  }, [
    autoenviar,
    pocketbaseIdentity,
    streaming,
    anexosCarregados,
    input,
    anexosPendentes,
    handleSend,
  ])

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
    // O prompt editado também passa a ser o topo da tela.
    ancorarPerguntaRef.current = true
    conversaAncoradaRef.current = conversation.id
    alinhamentoPendenteRef.current = true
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
        .then((msgs) => {
          setMessages(msgs)
          if (ancorarPerguntaRef.current) alinhamentoPendenteRef.current = true
        })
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
      if (ancorarPerguntaRef.current) alinhamentoPendenteRef.current = true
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
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-8 pb-60 pt-6">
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
            const anexosDaMensagem = anexosPorMensagem[message.id] || []
            // O Liminha acompanha a resposta: no notebook quando é a PRIMEIRA
            // resposta da conversa (ele acabou de digitar), joinha nas demais.
            // Durante o stream quem manda é o componente, que força 'pensando'.
            const primeiraResposta = index === 1 && messages[0]?.role === 'user'
            return (
              <ChatMessage
                key={message.id}
                role={message.role}
                anchor={message.id}
                anexos={anexosDaMensagem}
                estadoLiminha={primeiraResposta ? 'notebook' : 'joinha'}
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

          {/* Espaço EXATO que falta para a última pergunta alcançar o topo.
              Calculado, não fixo: o valor fixo deixava vazio no fim da
              resposta e uma barra de rolagem para o nada. */}
          {espacoFinal > 0 && <div aria-hidden="true" style={{ height: espacoFinal }} />}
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
            anexos={anexosPendentes}
            onAnexar={handleAnexar}
            onRemoverAnexo={handleRemoverAnexo}
            erroAnexo={erroAnexo}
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
