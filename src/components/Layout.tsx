import { Outlet } from 'react-router-dom'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/AppSidebar'
import { Header } from '@/components/Header'

/**
 * Moldura das telas internas.
 *
 * O Liminha NÃO fica mais fixo aqui (30/12): ele era um popup no canto inferior
 * direito com balão de dicas, e o dono trocou o plano — o boneco agora aparece
 * dentro do chat, à esquerda das respostas, com pose de pensando/joinha (ver
 * `src/components/LiminhaAvatar.tsx`). Por isso o `<AssistantMascot />` saiu
 * desta moldura.
 */
export default function Layout() {
  return (
    <div className="min-h-screen bg-[#001336] text-foreground font-sans relative selection:bg-[#14CDD7]/30 overflow-hidden">
      {/* Fundo ambiente — halos nas cores da marca */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden mix-blend-screen opacity-70">
        <div
          className="absolute top-[-22%] left-[-12%] w-[62%] h-[62%] bg-[#14CDD7] rounded-full blur-[150px] opacity-[0.16] animate-pulse motion-reduce:animate-none"
          style={{ animationDuration: '9s' }}
        />
        <div
          className="absolute bottom-[-18%] right-[-18%] w-[66%] h-[66%] bg-[#3B118D] rounded-full blur-[160px] opacity-40 animate-pulse motion-reduce:animate-none"
          style={{ animationDuration: '13s' }}
        />
        <div
          className="absolute top-[26%] right-[6%] w-[42%] h-[42%] bg-[#CCF224] rounded-full blur-[150px] opacity-[0.07] animate-pulse motion-reduce:animate-none"
          style={{ animationDuration: '11s' }}
        />
        <div className="absolute top-[8%] left-[28%] w-[36%] h-[36%] bg-[#073A79] rounded-full blur-[120px] opacity-40" />
      </div>

      <SidebarProvider className="relative z-10">
        <AppSidebar />
        <SidebarInset className="bg-transparent flex flex-col h-screen overflow-hidden">
          <Header />
          <main className="flex-1 overflow-hidden relative">
            <Outlet />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}
