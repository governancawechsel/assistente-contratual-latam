/**
 * Remove as referências numéricas entre colchetes que o agente cita no fim
 * das informações ("texto [1]", "texto [2, 3]", "texto [1-3]").
 *
 * Preserva o Markdown legítimo:
 * - links "[1](url)" e definições de link "[1]: url";
 * - conteúdo dentro de blocos de código (```) e de código inline (`...`).
 */

/** Referência numérica solta: [1], [12], [1, 2], [1-3]; sem "(" ou ":" logo depois (link/definição). */
const CITATION_RE = /[ \t]*\[\d+(?:\s*[,–-]\s*\d+)*\](?![(:])/g

/** Captura trechos de código (mantidos intactos) para separá-los da prosa. */
const CODE_SEGMENT_RE = /(```[\s\S]*?```|```[\s\S]*$|`[^`\n]*`)/

export function stripCitations(text: string): string {
  if (!text || !text.includes('[')) return text
  return text
    .split(CODE_SEGMENT_RE)
    .map((part, index) => (index % 2 === 1 ? part : part.replace(CITATION_RE, '')))
    .join('')
}
