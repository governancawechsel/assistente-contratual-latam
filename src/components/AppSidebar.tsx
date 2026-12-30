import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Plus,
  Home,
  Folder,
  LogOut,
  MessagesSquare,
  Settings,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Trash2,
  Star,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import {
  listConversations,
  setConversationFavorited,
  type Conversation,
} from '@/services/conversations'
import {
  listTemas,
  createTema,
  updateTema,
  deleteTema,
  TEMAS_SUGERIDOS,
  type Tema,
} from '@/services/temas'
import { useRealtime } from '@/hooks/use-realtime'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { WechselLogo } from '@/components/WechselLogo'
import { AccountSettingsDialog } from '@/components/account/AccountSettingsDialog'
import { TemaDialog } from '@/components/TemaDialog'
import { getUserInitials } from '@/lib/auth-service'
import { toast } from 'sonner'
import { AGENT_NAME, AGENT_ROLE } from '@/lib/agentIdentity'

export function AppSidebar() {
  const location = useLocation()
  const { user, signOut, pocketbaseIdentity } = useAuth()
  const navigate = useNavigate()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [temas, setTemas] = useState<Tema[]>([])
  const [temaDialogOpen, setTemaDialogOpen] = useState(false)
  const [temaEmEdicao, setTemaEmEdicao] = useState<Tema | null>(null)

  // Histórico real: recarrega quando a identidade PocketBase fica pronta e a
  // cada evento do PocketBase (nova conversa criada em outra aba/stream).
  useRealtime<Conversation>(
    'chat_conversations',
    () => {
      refreshConversations()
    },
    !!pocketbaseIdentity,
  )

  function refreshConversations() {
    if (!pocketbaseIdentity) return
    listConversations(pocketbaseIdentity.pbUserId)
      .then(setConversations)
      .catch(() => setConversations([]))
  }

  function refreshTemas() {
    if (!pocketbaseIdentity) return
    const userId = pocketbaseIdentity.pbUserId
    listTemas(userId)
      .then(async (lista) => {
        // Primeira vez da pessoa: semeia os dois temas que antes eram fixos no
        // código, para a aba não nascer vazia e ninguém perder o que já usava.
        if (lista.length === 0) {
          try {
            const criados = await Promise.all(
              TEMAS_SUGERIDOS.map((t) => createTema(userId, t.titulo, t.orientacao)),
            )
            setTemas(criados)
            return
          } catch {
            // se a criação falhar, mostra a lista vazia com a dica do "+"
          }
        }
        setTemas(lista)
      })
      .catch(() => setTemas([]))
  }

  useEffect(() => {
    refreshConversations()
    refreshTemas()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pocketbaseIdentity?.pbUserId])

  function handleSignOut() {
    signOut()
    setConversations([])
    setTemas([])
    toast.success('Você saiu da sua conta.', {
      action: { label: 'Entrar novamente', onClick: () => navigate('/login') },
    })
  }

  // Abrir um tema = consulta nova com a orientação pronta no campo de mensagem.
  // O rascunho vai por query string (?draft=), que a página de chat já lê.
  function abrirTema(tema: Tema) {
    navigate(`/chat/nova?draft=${encodeURIComponent(tema.orientacao)}`)
  }

  async function handleSalvarTema(titulo: string, orientacao: string) {
    if (!pocketbaseIdentity) return
    try {
      if (temaEmEdicao) {
        await updateTema(temaEmEdicao.id, { titulo, orientacao })
        toast.success('Tema atualizado.')
      } else {
        await createTema(pocketbaseIdentity.pbUserId, titulo, orientacao)
        toast.success('Tema criado.')
      }
      refreshTemas()
    } catch {
      toast.error('Não foi possível salvar o tema.')
    }
  }

  async function handleExcluirTema(tema: Tema) {
    try {
      await deleteTema(tema.id)
      toast.success('Tema removido.')
      refreshTemas()
    } catch {
      toast.error('Não foi possível remover o tema.')
    }
  }

  // Favoritar: marca na hora (a estrela responde sem esperar a rede) e desfaz
  // se o banco recusar, para a tela nunca mostrar um estado que não foi salvo.
  async function handleFavoritar(conversation: Conversation) {
    const novo = !conversation.favorited
    setConversations((prev) =>
      prev.map((c) => (c.id === conversation.id ? { ...c, favorited: novo } : c)),
    )
    try {
      await setConversationFavorited(conversation.id, novo)
      toast.success(novo ? 'Conversa favoritada.' : 'Conversa removida das favoritas.')
    } catch {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversation.id ? { ...c, favorited: conversation.favorited } : c,
        ),
      )
      toast.error('Não foi possível atualizar o favorito.')
    }
  }

  const favoritas = conversations.filter((c) => c.favorited)
  const historico = conversations.filter((c) => !c.favorited)

  function renderConversa(conversation: Conversation) {
    const ativa = location.pathname === `/chat/${conversation.id}`
    return (
      <SidebarMenuItem key={conversation.id}>
        <SidebarMenuButton asChild isActive={ativa}>
          <Link to={`/chat/${conversation.id}`} className="text-white/70 pr-7">
            <MessageSquare
              className={`w-4 h-4 shrink-0 ${
                conversation.favorited ? 'text-[#CCF224]' : 'text-white/30'
              }`}
            />
            <span className="truncate">{conversation.title}</span>
          </Link>
        </SidebarMenuButton>
        <button
          type="button"
          aria-label={
            conversation.favorited
              ? `Remover ${conversation.title} das favoritas`
              : `Favoritar ${conversation.title}`
          }
          aria-pressed={!!conversation.favorited}
          title={conversation.favorited ? 'Remover das favoritas' : 'Favoritar'}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            handleFavoritar(conversation)
          }}
          className={`absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCF224]/50 ${
            conversation.favorited
              ? 'text-[#CCF224] opacity-100 hover:bg-[#CCF224]/10'
              : 'text-white/30 opacity-0 group-hover/menu-item:opacity-100 hover:text-[#CCF224] hover:bg-white/10 focus:opacity-100'
          }`}
        >
          <Star className={`w-3.5 h-3.5 ${conversation.favorited ? 'fill-current' : ''}`} />
        </button>
      </SidebarMenuItem>
    )
  }

  return (
    <Sidebar className="border-none md:border-r md:border-r-white/[0.06] bg-[#000E29]/80 backdrop-blur-xl">
      <SidebarHeader className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center px-1" aria-label="Wechsel — início">
            <WechselLogo size="md" />
          </Link>
          <SidebarTrigger className="text-white/50 hover:text-white" />
        </div>

        <p className="px-1 -mt-1 font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7FE7EE]/70">
          {AGENT_ROLE}
        </p>
        <Button
          className="w-full justify-start gap-2 bg-[#14CDD7]/10 hover:bg-[#14CDD7]/20 text-[#8FEDF3] border border-[#14CDD7]/25 h-10 rounded-xl transition-all"
          onClick={() => navigate('/')}
        >
          <Plus className="w-4 h-4" />
          Nova consulta
        </Button>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location.pathname === '/'}>
                  <Link to="/">
                    <Home className="w-4 h-4" />
                    <span>Início</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location.pathname.startsWith('/chat')}>
                  <Link to={conversations[0] ? `/chat/${conversations[0].id}` : '/chat/nova'}>
                    <MessagesSquare className="w-4 h-4" />
                    <span>Conversas</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-white/35 flex justify-between items-center">
            Temas
            <button
              type="button"
              aria-label="Adicionar tema"
              title="Adicionar tema"
              onClick={() => {
                setTemaEmEdicao(null)
                setTemaDialogOpen(true)
              }}
              className="p-1 rounded-md text-white/40 hover:text-[#14CDD7] hover:bg-[#14CDD7]/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14CDD7]/50"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {temas.length === 0 && (
                <p className="px-2 py-1.5 text-xs text-white/30">
                  Nenhum tema ainda. Use + para criar o primeiro.
                </p>
              )}
              {temas.map((tema) => (
                <SidebarMenuItem key={tema.id}>
                  <SidebarMenuButton asChild>
                    <button
                      type="button"
                      onClick={() => abrirTema(tema)}
                      className="text-white/70 w-full text-left pr-7"
                      title={tema.orientacao}
                    >
                      <Folder className="w-4 h-4 text-[#14CDD7]/70 shrink-0" />
                      <span className="truncate">{tema.titulo}</span>
                    </button>
                  </SidebarMenuButton>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label={`Opções do tema ${tema.titulo}`}
                        className="absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded-md text-white/30 hover:text-white hover:bg-white/10 opacity-0 group-hover/menu-item:opacity-100 focus:opacity-100 transition-opacity"
                      >
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem
                        onClick={() => {
                          setTemaEmEdicao(tema)
                          setTemaDialogOpen(true)
                        }}
                      >
                        <Pencil className="w-3.5 h-3.5 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleExcluirTema(tema)}
                        className="text-[#FF7A85] focus:text-[#FF7A85]"
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-2" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {favoritas.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-white/35 flex items-center gap-1.5">
              <Star className="w-3 h-3 text-[#CCF224] fill-current" />
              Favoritas
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>{favoritas.map(renderConversa)}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        <SidebarGroup>
          <SidebarGroupLabel className="text-white/35">Histórico</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {conversations.length === 0 && (
                <p className="px-2 py-1.5 text-xs text-white/30">
                  Nenhuma conversa ainda. Envie a primeira mensagem para começar.
                </p>
              )}
              {historico.map(renderConversa)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 space-y-4">
        <div className="rounded-2xl p-4 relative overflow-hidden border border-[#14CDD7]/15 bg-gradient-to-br from-[#073A79]/40 to-[#3B118D]/25">
          <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-[#CCF224]/10 blur-2xl" />
          <h4 className="font-display font-semibold text-sm text-white mb-1.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#CCF224]" />
            Base normativa
          </h4>
          <p className="text-xs text-white/55 leading-relaxed">
            Contrato, anexos, procedimentos operacionais, cadastro de bases e organograma do
            contrato — num só lugar.
          </p>
        </div>

        <div className="flex items-center justify-between px-2 py-1 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar className="w-8 h-8 border border-white/10">
              {user?.photo ? (
                <AvatarImage
                  src={user.photo}
                  alt={`Foto de ${user.name}`}
                  className="w-full h-full object-cover"
                />
              ) : null}
              <AvatarFallback className="bg-gradient-to-br from-[#14CDD7]/30 to-[#3B118D]/50 text-white text-xs font-semibold">
                {user ? getUserInitials(user.name) : '??'}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium text-white/90 group-hover:text-white truncate">
                {user?.name ?? 'Visitante'}
              </span>
              <span className="text-xs text-white/40 truncate">{user?.email ?? ''}</span>
            </div>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              aria-label="Configurações da conta"
              title="Configurações da conta"
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-lg text-white/40 hover:text-[#14CDD7] hover:bg-[#14CDD7]/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14CDD7]/50"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Sair da conta"
              title="Sair"
              onClick={handleSignOut}
              className="p-2 rounded-lg text-white/40 hover:text-[#FF7A85] hover:bg-[#FF7A85]/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14CDD7]/50"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </SidebarFooter>

      <AccountSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      <TemaDialog
        open={temaDialogOpen}
        onOpenChange={setTemaDialogOpen}
        tema={temaEmEdicao}
        onSave={handleSalvarTema}
      />
    </Sidebar>
  )
}
