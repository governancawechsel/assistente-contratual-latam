import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'

/**
 * Renderiza o texto do agente como Markdown completo e seguro.
 *
 * - react-markdown não interpreta HTML cru por padrão (sem rehype-raw), então
 *   tags vindas do modelo aparecem como texto e nunca como marcação ativa.
 * - remark-gfm habilita tabelas, listas de tarefas, riscado e autolinks.
 * - A tipografia vem de .md-body em src/main.css (identidade Wechsel):
 *   hierarquia real de títulos, listas, citação, código e tabelas.
 * - Funciona durante o streaming: cada chunk re-renderiza o acumulado, então
 *   negrito/itálico já aparecem formatados assim que fecham.
 */

/** Marcadores inline que só fazem sentido em par (negrito, itálico, código, riscado). */
const PAIRED_MARKERS = ['**', '__', '*', '_', '~~', '`']

const escapeForRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Durante o streaming o texto chega pela metade: um "**" recém-digitado apareceria
 * cru na tela e "piscaria" até o par fechar. Aqui escondemos apenas o marcador
 * PENDENTE no fim do texto (não pareado) e fechamos cerca de código aberta,
 * para o leitor nunca ver asteriscos soltos. Ao final, o texto completo é
 * renderizado sem essa limpeza.
 */
export function stabilizeStreamingMarkdown(text: string): string {
  if (!text) return text
  let out = text

  // Cerca de código aberta (``` ímpar) — fecha para não engolir o resto do texto.
  const fences = (out.match(/```/g) || []).length
  if (fences % 2 === 1) out += '\n```'

  // Marcador inline pendente no fim do texto: mostra sem ele até o par fechar.
  const pair = PAIRED_MARKERS.find((marker) => out.endsWith(marker))
  if (pair) {
    const withoutMarker = out.slice(0, out.length - pair.length)
    const occurrences = (withoutMarker.match(new RegExp(escapeForRegex(pair), 'g')) || []).length
    // Par ímpar antes = este marcador abriria um novo trecho; esconde.
    if (occurrences % 2 === 0) out = withoutMarker
  }

  // Asterisco/underscore solto no fim, seguido só de espaço.
  out = out.replace(/(\*\*|__|\*|_|~~|`)\s+$/, '$1')

  return out
}

interface MarkdownContentProps {
  content: string
  /** Texto ainda em streaming: aplica a limpeza de marcadores pendentes. */
  streaming?: boolean
  /** Mensagens do usuário usam tipografia um pouco mais compacta. */
  compact?: boolean
}

export function MarkdownContent({
  content,
  streaming = false,
  compact = false,
}: MarkdownContentProps) {
  const source = streaming ? stabilizeStreamingMarkdown(content) : content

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
        {source}
      </ReactMarkdown>
    </div>
  )
}
