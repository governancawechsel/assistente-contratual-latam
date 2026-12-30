import { useEffect, useState } from 'react'
import { Star, Settings, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLocation, useParams } from 'react-router-dom'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useIsMobile } from '@/hooks/use-mobile'
import { AccountSettingsDialog } from '@/components/account/AccountSettingsDialog'
import { setConversationFavorited, type Conversation } from '@/services/conversations'
import { toast } from 'sonner'
import pb from '@/lib/pocketbase/client'
import { AGENT_NAME, AGENT_ROLE } from '@/lib/agentIdentity'

export function Header() {
  const location = useLocation()
  const { id: conversationId } = useParams<{ id: string }>()
  const isChat = location.pathname.startsWith('/chat')
  const isMobile = useIsMobile()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [favorited, setFavorited] = useState(false)
  const [salvando, setSalvando] = useState(false)

  // A estrela do cabeçalho age sobre a conversa aberta. "/chat/nova" (ou sem id)
  // ainda não existe no banco, então não há o que favoritar.
  const conversaAberta = isChat && !!conversationId && conversationId !== 'nova'

  useEffect(() => {
    setFavorited(false)
    if (!conversaAberta) return
    let cancelled = false
    pb.collection('chat_conversations')
      .getOne<Conversation>(conversationId!)
      .then((conv) => {
        if (!cancelled) setFavorited(!!conv.favorited)
      })
      .catch(() => {
        if (!cancelled) setFavorited(false)
      })
    return () => {
      cancelled = true
    }
  }, [conversationId, conversaAberta])

  async function handleFavoritar() {
    if (!conversaAberta || salvando) return
    const novo = !favorited
    setFavorited(novo) // responde na hora; desfaz se o banco recusar
    setSalvando(true)
    try {
      await setConversationFavorited(conversationId!, novo)
      toast.success(novo ? 'Conversa favoritada.' : 'Conversa removida das favoritas.')
    } catch {
      setFavorited(!novo)
      toast.error('Não foi possível atualizar o favorito.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <header className="flex items-center justify-between gap-3 px-4 h-16 shrink-0 sticky top-0 z-40 border-b border-white/[0.04] bg-[#001336]/40 backdrop-blur-xl">
      <div className="flex items-center gap-3 min-w-0">
        {isMobile && <SidebarTrigger className="text-white/60 hover:text-white" />}

        {/* Assinatura do agente: presente em toda tela, para a pessoa saber
            com quem está falando — e não confundir com o painel do contrato. */}
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[#14CDD7]/30 bg-[#14CDD7]/12 font-display text-[11px] font-bold tracking-wide text-[#7FE7EE]"
          >
            ACL
          </span>
          <div className="min-w-0 leading-tight">
            <p className="font-display text-sm md:text-[15px] font-semibold text-white truncate">
              {AGENT_NAME}
            </p>
            <p className="hidden sm:flex items-center gap-1 text-[11px] text-white/40 truncate">
              <ShieldCheck className="w-3 h-3 text-[#14CDD7]/80 shrink-0" />
              {isChat ? 'Consulta contratual' : `${AGENT_ROLE} · Wechsel × LATAM`}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 md:gap-2 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleFavoritar}
          disabled={!conversaAberta || salvando}
          aria-label={favorited ? 'Remover das favoritas' : 'Favoritar conversa'}
          aria-pressed={favorited}
          title={
            conversaAberta
              ? favorited
                ? 'Remover das favoritas'
                : 'Favoritar conversa'
              : 'Envie a primeira mensagem para poder favoritar'
          }
          className={`rounded-full hover:bg-white/10 disabled:opacity-40 ${
            favorited ? 'text-[#CCF224] hover:text-[#CCF224]' : 'text-white/60 hover:text-white'
          }`}
        >
          <Star className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full text-white/60 hover:text-white hover:bg-white/10"
          aria-label="Configurações da conta"
          onClick={() => setSettingsOpen(true)}
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      <AccountSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </header>
  )
}
