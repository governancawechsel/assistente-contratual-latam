import { useEffect, useRef } from 'react'
import { ChatInput } from '@/components/ChatInput'
import { ChatMessage } from '@/components/ChatMessage'

export default function Chat() {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [])

  return (
    <div className="flex flex-col h-full relative">
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-8 pb-40 pt-4">
        <div className="max-w-3xl mx-auto space-y-8">
          <ChatMessage
            role="user"
            content="Qual é a periodicidade prevista para as rondas nas bases?"
          />

          <ChatMessage
            role="assistant"
            content={
              <div className="space-y-4">
                <p>
                  A periodicidade das rondas está definida no Anexo de rondas do contrato, por base
                  e por tipo de área. O documento fixa a frequência esperada para cada ambiente,
                  incluindo as áreas críticas de operação.
                </p>
                <p className="text-white/60">
                  <span className="text-[#7FE7EE] font-medium">Origem:</span> contrato assinado e
                  anexo de rondas. Não há complemento de norma oficial necessário para esse ponto.
                </p>
                <p>Quer que eu detalhe a frequência de uma base específica?</p>
              </div>
            }
          />

          <ChatMessage role="user" content="E o prazo de atendimento para chamado corretivo?" />

          <ChatMessage
            role="assistant"
            content={
              <div className="space-y-4">
                <p>
                  Os prazos de atendimento seguem a matriz de SLA do contrato, que classifica cada
                  chamado por criticidade e define o tempo de resposta e de conclusão para cada
                  faixa.
                </p>
                <p className="text-white/60">
                  <span className="text-[#7FE7EE] font-medium">Origem:</span> Anexo de SLA do
                  contrato. A classificação de criticidade é a chave para encontrar o prazo
                  aplicável.
                </p>
              </div>
            }
          />
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-[#001336] via-[#001336]/95 to-transparent pointer-events-none">
        <div className="max-w-3xl mx-auto relative pointer-events-auto">
          <ChatInput className="shadow-2xl shadow-black/40" />
          <p className="text-center text-[11px] text-white/30 mt-3 font-medium tracking-wide">
            Respostas baseadas no contrato e anexos. Confirme informações sensíveis na fonte.
          </p>
        </div>
      </div>
    </div>
  )
}
