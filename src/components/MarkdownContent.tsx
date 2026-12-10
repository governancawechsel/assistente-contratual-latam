import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'

/**
 * Renderiza o texto do agente (e do usuário) como Markdown completo e seguro.
 *
 * - react-markdown não interpreta HTML cru por padrão (sem rehype-raw), então
 *   tags vindas do modelo aparecem como texto e não como marcação ativa.
 * - remark-gfm habilita tabelas, listas de tarefas, riscado e links automáticos.
 * - A tipografia é estilizada com a identidade da Wechsel (ver .md-body em
 *   src/main.css): títulos com hierarquia real, listas, citação, código e tabelas.
 * - Funciona igual durante o streaming: cada chunk re-renderiza o acumulado,
 *   então negrito/itálico já aparecem formatados assim que fecham.
 */

interface MarkdownContentProps {
  content: string
  /** Mensagens do usuário usam tipografia um pouco menor e mais compacta. */
  compact?: boolean
}

export function MarkdownContent({ content, compact = false }: MarkdownContentProps) {
  return (
    <div className={cn('md-body', compact && 'md-body--compact')}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Links sempre abrindo fora da aplicação.
          a: ({ node: _node, ...props }) => (
            <a {...props} target="_blank" rel="noopener noreferrer" />
          ),
          // Tabelas com rolagem horizontal em telas estreitas.
          table: ({ node: _node, ...props }) => (
            <div className="md-table-wrap">
              <table {...props} />
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
