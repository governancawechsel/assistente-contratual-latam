/**
 * Pose NOTEBOOK do Liminha — usada na PRIMEIRA resposta de cada conversa.
 *
 * POR QUE (30/12): o dono pediu o boneco "no PC" quando tivesse terminado. O
 * joinha cobre as respostas seguintes; o notebook abre a conversa, quando ele
 * acabou de "digitar" a primeira resposta.
 *
 * POR QUE PNG AQUI: esta pose saiu em WebP e não apareceu em parte dos
 * navegadores (imagem vazia, sem erro no console). PNG com paleta de 64 cores e
 * alpha dá 1,5 KB e funciona em qualquer lugar — não vale arriscar o boneco
 * sumir para economizar alguns bytes.
 *
 * Recortada de `uploads/42a40371-image.png`: fundo removido por flood fill e os
 * balões embutidos cortados ("Precisa de ajuda?", "Estou aqui!").
 *
 * 72x66 px (o dobro da exibição de 36 px de largura). Data URI em fragmentos de
 * 52 caracteres: a ferramenta de escrita do projeto trunca strings longas.
 */
const B64_NOTEBOOK = [
  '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',
  'jHXUAAAAAElFTkSuQmCC',
].join('')

export const liminhaNotebook = `data:image/png;base64,${B64_NOTEBOOK}`

export const liminhaNotebookAlt = 'Liminha no notebook, terminando de digitar a resposta'
