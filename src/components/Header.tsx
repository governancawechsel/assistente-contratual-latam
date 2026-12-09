import { useState } from 'react'
import { Share, Star, Settings, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useLocation } from 'react-router-dom'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useIsMobile } from '@/hooks/use-mobile'
import { AccountSettingsDialog } from '@/components/account/AccountSettingsDialog'

export function Header() {
  const location = useLocation()
  const isChat = location.pathname.startsWith('/chat')
  const isMobile = useIsMobile()
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <header className="flex items-center justify-between gap-3 px-4 h-16 shrink-0 sticky top-0 z-40 border-b border-white/[0.04] bg-[#001336]/40 backdrop-blur-xl">
      <div className="flex items-center gap-3 min-w-0">
        {isMobile && <SidebarTrigger className="text-white/60 hover:text-white" />}
        {isChat ? (
          <div className="flex items-center gap-3 animate-fade-in min-w-0">
            <h2 className="font-medium text-sm md:text-base text-white/90 truncate">
              Consulta contratual
            </h2>
            <Badge
              variant="secondary"
              className="hidden sm:inline-flex bg-[#14CDD7]/10 hover:bg-[#14CDD7]/15 text-[#7FE7EE] text-xs font-normal border border-[#14CDD7]/25"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#14CDD7] mr-1.5" />
              Confidencial
            </Badge>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-2 text-xs text-white/45">
            <ShieldCheck className="w-3.5 h-3.5 text-[#14CDD7]" />
            <span>Escopo técnico · Contrato Wechsel × LATAM</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 md:gap-2 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full text-white/60 hover:text-white hover:bg-white/10"
          aria-label="Compartilhar"
        >
          <Share className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full text-white/60 hover:text-white hover:bg-white/10"
          aria-label="Favoritar"
        >
          <Star className="w-4 h-4" />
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
