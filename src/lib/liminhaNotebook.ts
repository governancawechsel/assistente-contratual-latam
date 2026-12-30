/**
 * Pose NOTEBOOK do Liminha — usada na PRIMEIRA resposta de cada conversa.
 *
 * POR QUE (30/12): o dono pediu o boneco "no PC" quando tivesse terminado. O
 * joinha já existe (`liminhaAvatar`, em src/lib/liminha.ts) e é o estado normal
 * de resposta concluída; o notebook entra na abertura da conversa, quando ele
 * acabou de "digitar" a primeira resposta — dá a sensação de que estava
 * trabalhando ali desde o começo.
 *
 * Recortada de `uploads/42a40371-image.png`: alpha nativo, remoção de fundo
 * conectado às bordas por flood fill e corte dos balões embutidos
 * ("Precisa de ajuda?" e "Estou aqui!") — o balão do chat é HTML.
 *
 * 79x72 px (o dobro da exibição de ~40 px de largura). Data URI em fragmentos
 * de 52 caracteres: a ferramenta de escrita do projeto trunca strings longas.
 */
const B64_NOTEBOOK = [
  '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',
  'Pckpdy+7BZ6cApGygCZMAAAA',
].join('')

export const liminhaNotebook = `data:image/webp;base64,${B64_NOTEBOOK}`

export const liminhaNotebookAlt = 'Liminha no notebook, terminando de digitar a resposta'
