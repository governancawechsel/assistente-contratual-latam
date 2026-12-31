/**
 * liminhaPoses.ts — as seis poses animadas do Liminha, usadas **só no chat**.
 *
 * ATENÇÃO AOS DOIS NOMES: o AGENTE é o **ACL**; o BONECO é o **Liminha**.
 * Nunca escreva "ACL" no `alt` da imagem do boneco.
 *
 * ── DE ONDE VEM (30/12, versão 2 da arte) ─────────────────────────────────
 * Origem: `Captura_de_tela_2026-12-30_165438.png`. Seis avatares já compostos
 * dentro de um círculo azul — o disco e o recorte vêm prontos na arte, não há
 * fundo branco para remover nem balão para limpar (só a pose do notebook tem o
 * balão "Precisa de ajuda?", que faz parte do desenho).
 *
 * O que foi feito: cada círculo localizado por **centro e diâmetro medidos**,
 * recortado com margem exata, ampliado 8x com LANCZOS e mascarado por elipse
 * para a borda sair limpa. Depois reduzido a 96 px com paleta de 32 cores.
 *
 * POSES (todas 96x96, ~2,4–2,6 KB)
 *   joinha    → polegar para cima, riso aberto, traços verdes
 *   ola       → acenando com a mão, traços brancos de movimento
 *   pensando  → mão no queixo, olhar para cima, ponto de interrogação
 *   aponta    → dedo em riste, duas riscas brancas de ênfase
 *   boa       → punhos erguidos, olhos fechados de tanto rir
 *   notebook  → debruçado no laptop, balão "Precisa de ajuda?"
 *
 * ── POR QUE ESTE ARQUIVO É SEPARADO DE `liminha.ts` ───────────────────────
 * `liminha.ts` guarda a arte do **login e cadastro** (o WebP de 92x98 que o
 * dono aprovou). O dono foi explícito: *"não mexa no avatar do login e cadastro,
 * apenas no que está na tela de chat"*. Manter as duas em arquivos distintos
 * torna impossível trocar uma quando se mexe na outra — foi esse o erro que ele
 * já corrigiu uma vez.
 *
 * ── COMO O CHAT USA ───────────────────────────────────────────────────────
 *   agente processando ............... `pensando` (FIXO)
 *   resposta entregue ................ alterna entre as outras cinco
 *
 * A alternância é feita no componente `LiminhaAvatar`, não aqui: este arquivo
 * só entrega as imagens. Ver `CICLO` lá.
 *
 * ── VERIFICAÇÃO QUE VALE ──────────────────────────────────────────────────
 * O navegador de automação padrão reporta `naturalWidth 0` mesmo em PNG válido
 * — dá falso negativo. Confira sempre no Chrome:
 *   document.querySelector('img[alt*=Liminha]').naturalWidth  // 96
 */

/* ── joinha: polegar para cima ──────────────────────────────────────────── */
const B64_JOINHA = [
  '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',
].join('')

/* ── ola: acenando com a mão ────────────────────────────────────────────── */
const B64_OLA = [
  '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',
  '9PgPvD17/Oc/3/2VQir5e3UAAAAASUVORK5CYII=',
].join('')

/* ── pensando: mão no queixo, ponto de interrogação ─────────────────────── */
const B64_PENSANDO = [
  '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',
  'VuVCXL4AAAAASUVORK5CYII=',
].join('')

/* ── aponta: dedo em riste ──────────────────────────────────────────────── */
const B64_APONTA = [
  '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',
  'rwD+A7LbjnFcxeSZAAAAAElFTkSuQmCC',
].join('')

/* ── boa: punhos erguidos ───────────────────────────────────────────────── */
const B64_BOA = [
  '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',
].join('')

/* ── notebook: debruçado no laptop, balão "Precisa de ajuda?" ───────────── */
const B64_NOTEBOOK = [
  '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',
].join('')

/** Polegar para cima — resposta entregue. */
export const liminhaJoinha = `data:image/png;base64,${B64_JOINHA}`

/** Acenando — saudação. */
export const liminhaOla = `data:image/png;base64,${B64_OLA}`

/** Mão no queixo — o agente está processando. */
export const liminhaPensando = `data:image/png;base64,${B64_PENSANDO}`

/** Dedo em riste — ênfase. */
export const liminhaAponta = `data:image/png;base64,${B64_APONTA}`

/** Punhos erguidos — comemoração. */
export const liminhaBoa = `data:image/png;base64,${B64_BOA}`

/** Debruçado no laptop — "Precisa de ajuda?". */
export const liminhaNotebook = `data:image/png;base64,${B64_NOTEBOOK}`

/*
 * O `alt` fala do Liminha. Nunca escreva "ACL" no alt da imagem do boneco:
 * o ACL é o agente, o Liminha é o personagem.
 */
export const liminhaPosesAlt = {
  joinha: 'Liminha, o boneco do assistente, sorrindo e fazendo sinal de positivo',
  ola: 'Liminha acenando com a mão, dando boas-vindas',
  pensando: 'Liminha com a mão no queixo, pensando na resposta',
  aponta: 'Liminha apontando com o dedo, chamando atenção para um ponto',
  boa: 'Liminha com os punhos erguidos, comemorando',
  notebook: 'Liminha debruçado sobre o notebook, perguntando se precisa de ajuda',
} as const

export type PoseLiminha = keyof typeof liminhaPosesAlt

/** Mapa pose → imagem, para o componente escolher sem `if` encadeado. */
export const LIMINHA_POSES: Record<PoseLiminha, string> = {
  joinha: liminhaJoinha,
  ola: liminhaOla,
  pensando: liminhaPensando,
  aponta: liminhaAponta,
  boa: liminhaBoa,
  notebook: liminhaNotebook,
}
