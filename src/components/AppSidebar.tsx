import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Plus,
  Home,
  Folder,
  Clock,
  LogOut,
  MessagesSquare,
  Settings,
  MessageSquare,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { listConversations, type Conversation } from '@/services/conversations'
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
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { WechselLogo } from '@/components/WechselLogo'
import { AccountSettingsDialog } from '@/components/account/AccountSettingsDialog'
import { getUserInitials } from '@/lib/auth-service'
import { toast } from 'sonner'

const THEMES = [
  { id: '1', title: 'Escopo e SLA', icon: Folder },
  { id: '2', title: 'PMOC e rondas', icon: Folder },
]

export function AppSidebar() {
  const location = useLocation()
  const { user, signOut, pocketbaseIdentity } = useAuth()
  const navigate = useNavigate()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [conversations, setConversations] = useState<Conversation[]>([])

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

  useEffect(() => {
    refreshConversations()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pocketbaseIdentity?.pbUserId])

  function handleSignOut() {
    signOut()
    setConversations([])
    toast.success('Você saiu da sua conta.', {
      action: { label: 'Entrar novamente', onClick: () => navigate('/login') },
    })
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
          <SidebarGroupLabel className="text-white/35 flex justify-between items-center group/label">
            Temas
            <Plus className="w-3 h-3 opacity-0 group-hover/label:opacity-100 cursor-pointer" />
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {THEMES.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton asChild>
                    <a href="#" className="text-white/70">
                      <item.icon className="w-4 h-4 text-[#14CDD7]/70" />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-white/35">Histórico</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {conversations.length === 0 && (
                <p className="px-2 py-1.5 text-xs text-white/30">
                  Nenhuma conversa ainda. Envie a primeira mensagem para começar.
                </p>
              )}
              {conversations.map((conversation) => (
                <SidebarMenuItem key={conversation.id}>
                  <SidebarMenuButton
                    asChild
                    isActive={location.pathname === `/chat/${conversation.id}`}
                  >
                    <Link to={`/chat/${conversation.id}`} className="text-white/70">
                      <MessageSquare className="w-4 h-4 text-white/30 shrink-0" />
                      <span className="truncate">{conversation.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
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
            Respostas fundamentadas no contrato assinado e anexos, com separação entre contrato,
            norma oficial e interpretação técnica.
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
    </Sidebar>
  )
}
