import {
  FileText,
  ListChecks,
  CalendarClock,
  ShieldCheck,
  Users,
  Wrench,
  Activity,
  TrendingUp,
  Info,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

import { ChatInput } from '@/components/ChatInput'
import { WechselLogo } from '@/components/WechselLogo'
import { useAuth } from '@/hooks/use-auth'
import { getUserInitials } from '@/lib/auth-service'
import { listConversations, type Conversation } from '@/services/conversations'
import { descartarAnexo, uploadAttachment, type Attachment } from '@/services/attachments'
import { useRealtime } from '@/hooks/use-realtime'
import { toast } from 'sonner'
import { AGENT_NAME, AGENT_TAGLINE } from '@/lib/agentIdentity'

function greeting(): string {
  const h = new Date().getHours()
  if (h < 5) return 'Boa madrugada'
  if (h < 12) return 'Bom dia'
  if (h < 18) return 'Boa tarde'
  return 'Boa noite'
}

/**
 * Sugestões de partida: cobrem as quatro frentes que o assistente domina hoje —
 * regra contratual, prazo de atendimento, rotina de campo e retrato operacional.
 */
const QUICK_ACTIONS = [
  { icon: FileText, label: 'Escopo do Anexo 01' },
  { icon: ListChecks, label: 'Prazos de SLA' },
  { icon: CalendarClock, label: 'Periodicidade das rondas' },
  { icon: Activity, label: 'OS abertas por base' },
  { icon: TrendingUp, label: 'Indicadores do contrato' },
  { icon: Users, label: 'Equipe e regime de trabalho' },
  { icon: Wrench, label: 'PMOC e climatização' },
]

/** Quantos cards de sugestão e de consultas recentes a tela inicial mostra. */
const SUGESTOES_VISIVEIS = 3
const CONSULTAS_RECENTES_VISIVEIS = 3

/**
 * Janela de sugestões do dia: avança um item por dia (dia UTC), então o conjunto
 * visível muda ao longo do tempo, fica estável durante o dia e nunca repete item
 * dentro da janela (pool maior que o tamanho da janela).
 */
function sugestoesDoDia() {
  const dia = Math.floor(Date.now() / 86_400_000)
  const inicio = dia % QUICK_ACTIONS.length
  return Array.from(
    { length: SUGESTOES_VISIVEIS },
    (_, k) => QUICK_ACTIONS[(inicio + k) % QUICK_ACTIONS.length],
  )
}

export default function Index() {
  const { user, pocketbaseIdentity } = useAuth()
  const navigate = useNavigate()
  const firstName = user?.name.trim().split(/\s+/)[0] ?? ''
  const [draft, setDraft] = useState('')
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [anexos, setAnexos] = useState<Attachment[]>([])
  const [erroAnexo, setErroAnexo] = useState<string | null>(null)

  useRealtime<Conversation>(
    'chat_conversations',
    () => {
      if (!pocketbaseIdentity) return
      listConversations(pocketbaseIdentity.pbUserId)
        .then(setConversations)
        .catch(() => {})
    },
    !!pocketbaseIdentity,
  )

  useEffect(() => {
    if (!pocketbaseIdentity) return
    listConversations(pocketbaseIdentity.pbUserId)
      .then(setConversations)
      .catch(() => {})
  }, [pocketbaseIdentity?.pbUserId])

  const handleAnexar = useCallback(async (file: File): Promise<Attachment | null> => {
    setErroAnexo(null)
    try {
      const anexo = await uploadAttachment({ file })
      setAnexos((prev) => [...prev, anexo].slice(0, 3))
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
  }, [])

  const handleRemoverAnexo = useCallback((id: string) => {
    setAnexos((prev) => prev.filter((a) => a.id !== id))
    setErroAnexo(null)
    descartarAnexo(id)
  }, [])

  /**
   * Envia a primeira mensagem da nova conversa.
   *
   * A conversa é criada no envio, então os anexos vão por query string
   * (?anexos=id,id) e a página de chat os recolhe — assim o arquivo já
   * convertido não se perde na troca de rota.
   *
   * `autoenviar=1` faz a página de chat disparar o envio assim que monta: sem
   * isso o primeiro Enter (ou clique na setinha) apenas abria a conversa com o
   * texto no campo, e a pessoa precisava enviar de novo.
   */
  function handleDraftSend() {
    const text = draft.trim()
    if (!text && anexos.length === 0) return
    const params = new URLSearchParams()
    if (text) params.set('draft', text)
    if (anexos.length > 0) params.set('anexos', anexos.map((a) => a.id).join(','))
    params.set('autoenviar', '1')
    navigate(`/chat/nova?${params.toString()}`)
  }

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 md:px-12 lg:px-24 pb-24">
      <div className="max-w-4xl mx-auto w-full flex flex-col pt-8 md:pt-14 animate-fade-in-up">
        {/* Marca + saudação */}
        <div className="text-center space-y-4 mb-10">
          <div className="flex justify-center mb-2">
            <WechselLogo size="lg" showTagline />
          </div>
          {/* Mesma medida do boneco do Liminha (60px). Centralização por flex, sem translate. */}
          {user && (
            <div className="flex justify-center">
              <Avatar className="h-[60px] w-[60px] border border-white/10">
                {user.photo ? <AvatarImage src={user.photo} alt={`Foto de ${user.name}`} /> : null}
                <AvatarFallback className="bg-gradient-to-br from-[#14CDD7]/30 to-[#3B118D]/50 text-white text-lg font-semibold">
                  {getUserInitials(user.name)}
                </AvatarFallback>
              </Avatar>
            </div>
          )}
          <h1 className="font-display text-3xl md:text-4xl lg:text-[40px] font-semibold tracking-tight text-white">
            {greeting()}
            {firstName ? `, ${firstName}` : ''}
          </h1>
        </div>

        {/* Entrada */}
        <div className="w-full max-w-3xl mx-auto mb-8">
          <ChatInput
            focused
            value={draft}
            onValueChange={setDraft}
            onSend={handleDraftSend}
            anexos={anexos}
            onAnexar={handleAnexar}
            onRemoverAnexo={handleRemoverAnexo}
            erroAnexo={erroAnexo}
          />
        </div>

        {/* Sugestões */}
        <div className="flex flex-wrap justify-center gap-3 mb-10 max-w-3xl mx-auto w-full">
          {sugestoesDoDia().map((action, i) => (
            <Button
              key={i}
              variant="secondary"
              className="rounded-full bg-white/[0.04] hover:bg-[#14CDD7]/12 border border-white/[0.06] hover:border-[#14CDD7]/30 text-white/75 hover:text-white h-10 px-5 gap-2 transition-all"
              onClick={() => navigate(`/chat/nova?draft=${encodeURIComponent(action.label)}`)}
            >
              <action.icon className="w-4 h-4 text-[#14CDD7]/80" />
              {action.label}
            </Button>
          ))}
        </div>

        {/* O que a base cobre */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 max-w-3xl mx-auto w-full">
          <div className="relative rounded-3xl p-6 h-48 overflow-hidden border border-[#14CDD7]/15 bg-gradient-to-br from-[#073A79]/35 to-[#3B118D]/20">
            <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-[#14CDD7]/15 blur-3xl" />
            <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7FE7EE] bg-[#14CDD7]/10 border border-[#14CDD7]/20 px-2.5 py-1 rounded-full mb-3">
              <ShieldCheck className="w-3 h-3" />
              Regra contratual
            </div>
            <h3 className="font-display text-white font-semibold mb-2">Contrato e anexos</h3>
            <p className="text-sm text-white/55 leading-relaxed">
              Escopo, níveis de serviço, PMOC, rondas, LPU de serviços e materiais, obrigações e
              prazos — direto do contrato assinado e dos seus anexos.
            </p>
          </div>

          <div className="relative rounded-3xl p-6 h-48 overflow-hidden border border-white/[0.06] bg-white/[0.03]">
            <div className="absolute -bottom-10 -left-8 w-28 h-28 rounded-full bg-[#CCF224]/10 blur-3xl" />
            <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B9D96B] bg-[#CCF224]/10 border border-[#CCF224]/20 px-2.5 py-1 rounded-full mb-3">
              <Activity className="w-3 h-3" />
              Operação
            </div>
            <h3 className="font-display text-white font-semibold mb-2">Monitoramento e índices</h3>
            <p className="text-sm text-white/55 leading-relaxed">
              Ordens em aberto, prazos, preventivas e os quatro indicadores do contrato — com a data
              do dado e leitura do que ele significa.
            </p>
          </div>
        </div>

        {/* Aviso de atualização — o dado é um retrato, não o tempo real */}
        <div className="max-w-3xl mx-auto w-full mb-10">
          <div className="flex items-start gap-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
            <Info className="w-4 h-4 text-[#14CDD7]/70 shrink-0 mt-0.5" />
            <p className="text-xs text-white/45 leading-relaxed">
              Os números operacionais refletem a última atualização da base de monitoramento,
              informada em cada resposta. Entre a atualização e a sua consulta a operação pode ter
              mudado — para o estado do momento, consulte o sistema de origem.
            </p>
          </div>
        </div>

        {/* Consultas recentes — agora do histórico real do usuário */}
        <div className="max-w-3xl mx-auto w-full">
          <div className="flex items-center gap-2 mb-4 text-white/70">
            <span className="font-medium text-sm">Consultas recentes</span>
          </div>

          {conversations.length === 0 ? (
            <p className="text-white/30 text-sm py-8">
              Nenhuma consulta ainda — sua primeira conversa aparece aqui.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:gap-4 w-full">
              {conversations.slice(0, CONSULTAS_RECENTES_VISIVEIS).map((chat) => (
                <Link to={`/chat/${chat.id}`} key={chat.id} className="block min-w-0">
                  <div className="rounded-2xl p-4 sm:p-5 w-full h-32 flex flex-col justify-between border border-white/[0.06] bg-white/[0.03] hover:border-[#14CDD7]/25 hover:bg-white/[0.05] transition-all hover:-translate-y-1">
                    <FileText className="w-4 h-4 text-[#14CDD7]/60" />
                    <div className="min-w-0">
                      <h4 className="text-white font-medium text-sm mb-1 truncate">{chat.title}</h4>
                      <p className="text-white/35 text-xs">
                        {new Date(chat.last_message_at).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
