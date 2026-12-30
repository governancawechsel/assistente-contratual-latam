/**
 * Pose PENSATIVA do Liminha, usada enquanto o agente processa a resposta.
 *
 * POR QUE EXISTE (30/12): o dono tirou o popup do canto da tela e pediu o
 * Liminha DENTRO do chat, à esquerda das respostas do agente, como se estivesse
 * respondendo. Enquanto o agente pensa, ele aparece pensativo (mão no queixo e
 * interrogação); quando a resposta termina, ele dá o joinha.
 *
 * O joinha é a pose que já existia (`liminhaAvatar`, em src/lib/liminha.ts) —
 * não precisa de imagem nova. Aqui fica só a pensativa.
 *
 * Recortada de `uploads/42a40371-image.png`: alpha nativo, remoção do fundo
 * conectado às bordas por flood fill e corte do balão "Hmm..." que vinha
 * embutido (o balão do chat é HTML; texto na imagem duplicaria a fala).
 *
 * 72 px de altura — o dobro da exibição de 36 px, para nitidez em tela 2x.
 * Data URI em fragmentos de 52 caracteres: a ferramenta de escrita do projeto
 * trunca strings longas numa linha.
 */
const B64_PENSANDO = [
  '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',
].join('')

export const liminhaPensando = `data:image/webp;base64,${B64_PENSANDO}`

export const liminhaPensandoAlt = 'Liminha pensativo, com a mão no queixo, esperando a resposta'
