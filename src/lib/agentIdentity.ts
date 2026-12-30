/**
 * Identidade do agente e do bonequinho — fonte única dos nomes exibidos.
 *
 * SÃO DUAS COISAS DIFERENTES, e já custou caro tratar como uma só:
 *   · AGENTE  → "ACL: Agente Contratual LATAM" (a sigla curta é "ACL"). É quem
 *     responde, interpreta o contrato e faz as análises.
 *   · BONECO  → "Liminha". É o personagem 3D que aparece no canto da tela e dá
 *     as dicas de uso. NÃO é o agente, e não substitui o nome do agente.
 *
 * Regra de escrita: o nome completo do agente vai em cabeçalho, login e título
 * da aba; a sigla "ACL" cabe em espaços apertados; "Liminha" só aparece no
 * balão e no `alt` da imagem — nunca como nome do assistente.
 */
export const AGENT_NAME = 'ACL: Agente Contratual LATAM'
export const AGENT_SHORT = 'ACL'
export const AGENT_ROLE = 'Agente Contratual'
export const AGENT_TAGLINE = 'Consultas sobre o contrato Wechsel × LATAM.'

/** Frase curta do balão. Mantida para não quebrar quem já a importa. */
export const AGENT_HINT = 'Posso consultar o contrato para você.'

/** O bonequinho que dá as dicas. Nome próprio, distinto do agente. */
export const MASCOT_NAME = 'Liminha'
export const MASCOT_GREETING = `Olá, eu sou o ${MASCOT_NAME}! 👋`
