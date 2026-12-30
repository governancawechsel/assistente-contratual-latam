import { liminhaAvatar, liminhaAvatarAlt } from '@/lib/liminha'

/**
 * O Liminha dentro do cartão de login/cadastro.
 *
 * MUDANÇA DE 30/12 (pedido do dono): antes ele ficava FORA do cartão, acima,
 * a 112 px, com uma fala embaixo ("Oi! Eu sou o Liminha…"). O dono pediu três
 * coisas:
 *   1. tirar o fundo/mancha atrás dele;
 *   2. trazer o boneco para DENTRO da delimitação central, onde ficam os campos;
 *   3. remover a frase que o acompanhava.
 *
 * O QUE ERA A "MANCHA": a imagem em si já tem fundo transparente de verdade
 * (alfa 0 nos cantos — conferido no arquivo publicado). O que desenhava um
 * retângulo/brilho atrás do boneco era o `drop-shadow` ciano aplicado no <img>.
 * Aqui ele não existe: nenhuma sombra, nenhum halo, nenhuma caixa. O boneco é
 * só o boneco, apoiado no fundo do próprio cartão.
 *
 * TAMANHO: 84 px de altura. Dentro do cartão o espaço é dividido com o título,
 * os campos e o botão; acima de ~96 px o boneco empurra o formulário para baixo
 * em telas de notebook. 84 px mantém o rosto legível (a arte tem 92x98 nativos,
 * então é redução — não ampliação) e o cartão inteiro visível sem rolagem.
 *
 * O ACENO CONTINUA: `liminha-wave` é a animação de cumprimento definida em
 * main.css (dentro de `prefers-reduced-motion: no-preference`, então quem
 * desliga movimento no sistema vê o boneco parado). É o que faz ele "interagir"
 * sem precisar de texto.
 *
 * OS DOIS NOMES: o BONECO é o **Liminha**; o AGENTE é o **ACL**. O `alt` fala
 * do Liminha — nunca escreva "ACL" nele.
 */
export function LiminhaNoCartao({ className }: { className?: string }) {
  return (
    <div className={className}>
      <img
        src={liminhaAvatar}
        alt={liminhaAvatarAlt}
        width={84}
        height={89}
        draggable={false}
        decoding="async"
        className="liminha-wave h-[84px] w-auto select-none"
      />
    </div>
  )
}
