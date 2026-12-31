import { useEffect, useRef, useState } from 'react'
import { LIMINHA_POSES, liminhaPosesAlt, type PoseLiminha } from '@/lib/liminhaPoses'
import { MASCOT_NAME } from '@/lib/agentIdentity'
import { cn } from '@/lib/utils'

/**
 * Liminha ao lado das respostas do agente, na tela de chat.
 *
 * ATENÇÃO AOS DOIS NOMES: o AGENTE é o **ACL**; o BONECO é o **Liminha**.
 * O `alt` e o `title` falam do Liminha — nunca escreva "ACL" neles.
 *
 * ────────────────────────────────────────────────────────────────────────
 * SEM DISCO EM CSS — O CÍRCULO FAZ PARTE DA IMAGEM (pedido de 31/12)
 * ────────────────────────────────────────────────────────────────────────
 * O dono pediu: "substitua o avatar e o círculo por uma animação que alterna
 * entre essas imagens". Antes havia duas coisas: um disco desenhado com
 * `bg-gradient` + `ring` em CSS, e uma imagem recortada por cima.
 *
 * Agora não existe disco em CSS. Cada PNG já traz o círculo azul com anel na
 * própria arte, então o que se vê na tela é **a imagem inteira**, sem camada de
 * fundo. Isso resolve de uma vez a "mancha escura" que o dono apontou: não há
 * gradiente nem sombra para vazar, porque não há fundo separado.
 *
 * ────────────────────────────────────────────────────────────────────────
 * A ANIMAÇÃO (o que o dono pediu)
 * ────────────────────────────────────────────────────────────────────────
 *
 * 1) AGENTE PROCESSANDO → `pensando`, FIXO.
 *    Enquanto a resposta é gerada, ele fica com a mão no queixo e o ponto de
 *    interrogação. Não troca de pose: quem olha de relance precisa ler "estou
 *    trabalhando nisso", e uma imagem que muda toda hora diria o contrário.
 *
 * 2) RESPOSTA ENTREGUE → ALTERNA entre as outras cinco.
 *    `joinha → boa → aponta → notebook → ola`, uma a cada 4,2 s, voltando ao
 *    começo. A troca nunca acontece durante o stream.
 *
 * POR QUE 4,2 s: abaixo de ~3 s vira pisca-pisca e distrai da leitura; acima de
 * ~6 s a pessoa pode achar que travou. 4,2 s dá tempo de notar a mudança sem
 * competir com o texto.
 *
 * A TROCA É SUAVE: cada pose entra com `liminha-troca` (main.css), um fade
 * curto com leve escala. Sem isso a imagem "pula" de um desenho para outro e
 * parece falha de carregamento.
 *
 * ── TAMANHO ──────────────────────────────────────────────────────────────
 * 60 px. A arte tem 96 px nativos, então o navegador REDUZ e o rosto fica
 * nítido em tela retina. Acima de ~72 px o boneco disputa atenção com o texto;
 * abaixo de ~52 px o rosto vira mancha.
 *
 * ── REGRA DE OURO ────────────────────────────────────────────────────────
 * Nada de `absolute` + `translate` aqui. As animações usam `transform`, que
 * substituiria o translate e descentralizaria o boneco. A centralização é por
 * flex.
 *
 * ── A ARTE DO LOGIN É OUTRA ──────────────────────────────────────────────
 * As telas de entrada usam `liminhaAvatar` (o WebP de `liminha.ts`), por pedido
 * explícito do dono: "não mexa no avatar do login e cadastro, apenas no que
 * está na tela de chat". Este componente não importa nada de `liminha.ts`.
 */

/** Estados aceitos de fora: os do fluxo do chat. */
export type EstadoLiminha = 'pensando' | 'joinha' | 'notebook' | 'boa' | 'ola' | 'aponta'

/** A pose que fica fixa enquanto o agente trabalha. */
const POSE_PROCESSANDO: PoseLiminha = 'pensando'

/**
 * A ordem da alternância depois da resposta.
 *
 * Começa em `joinha` porque é a pose de "resolvido", a mais coerente com o
 * instante em que a resposta aparece. `notebook` entra no meio para lembrar que
 * ele consultou os documentos — é o gesto do trabalho, não da comemoração.
 */
const CICLO: PoseLiminha[] = ['joinha', 'boa', 'aponta', 'notebook', 'ola']

/** Tempo de cada pose, em ms. Ver "POR QUE 4,2 s" acima. */
const INTERVALO_MS = 4200

/** Largura de exibição, em px. Ver TAMANHO. */
const LARGURA = 60

/**
 * Animação de cada pose.
 *
 * A maioria entra com a troca suave. `pensando` tem o balanço lento de quem
 * pensa; `notebook` balança como quem digita.
 */
const ANIMACAO: Record<PoseLiminha, string | undefined> = {
  pensando: 'liminha-pensa',
  notebook: 'liminha-digita',
  joinha: 'liminha-troca',
  boa: 'liminha-troca',
  ola: 'liminha-troca',
  aponta: 'liminha-troca',
}

const TITULOS: Record<PoseLiminha, string> = {
  pensando: `${MASCOT_NAME} está pensando…`,
  joinha: `${MASCOT_NAME} respondeu`,
  boa: `${MASCOT_NAME} comemora`,
  aponta: `${MASCOT_NAME} destaca um ponto`,
  notebook: `${MASCOT_NAME} consultou os documentos`,
  ola: `${MASCOT_NAME} está à disposição`,
}

interface LiminhaAvatarProps {
  estado: EstadoLiminha
  className?: string
}

export function LiminhaAvatar({ estado, className }: LiminhaAvatarProps) {
  const processando = estado === 'pensando'

  /**
   * Índice do ciclo. Avança sozinho só quando NÃO está processando.
   *
   * O `useEffect` abaixo desarma o timer quando o stream começa; sem isso, um
   * intervalo antigo trocaria a pose no meio do processamento.
   */
  const [indice, setIndice] = useState(0)

  // Reinicia a alternância do começo quando o agente volta a trabalhar, para
  // que a próxima resposta comece sempre com o joinha.
  const anteriorProcessando = useRef(processando)
  useEffect(() => {
    if (processando !== anteriorProcessando.current) {
      anteriorProcessando.current = processando
      if (!processando) setIndice(0)
    }
  }, [processando])

  useEffect(() => {
    if (processando) return
    const id = window.setInterval(() => {
      setIndice((i) => (i + 1) % CICLO.length)
    }, INTERVALO_MS)
    return () => window.clearInterval(id)
  }, [processando])

  const pose: PoseLiminha = processando ? POSE_PROCESSANDO : CICLO[indice]

  return (
    <div
      // Centralização por flex; nada de `absolute` + `translate`.
      className={cn('mt-0.5 flex shrink-0 select-none items-center justify-center', className)}
      style={{ width: LARGURA, height: LARGURA }}
      title={TITULOS[pose]}
    >
      <img
        // A `key` faz o React trocar o elemento a cada pose, o que reinicia a
        // animação de entrada. Sem ela, a classe nova entra num elemento que já
        // animou e o fade não roda.
        key={pose}
        src={LIMINHA_POSES[pose]}
        alt={liminhaPosesAlt[pose]}
        width={LARGURA}
        height={LARGURA}
        loading="eager"
        decoding="async"
        draggable={false}
        className={ANIMACAO[pose]}
        style={{ width: LARGURA, height: LARGURA, display: 'block' }}
      />
    </div>
  )
}
