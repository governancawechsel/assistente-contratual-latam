/// <reference path="../pb_data/types.d.ts" />
/**
 * 0057 — Conserta a seção 21 (apontava para ferramentas removidas) e enxuga.
 *
 * CONTEXTO: em 30/12 a primeira consulta estourava em ~15s e a pessoa via tela
 * vazia. A causa medida foi o tool-calling: cada ferramenta custa uma rodada
 * extra do modelo (1 rodada ≈ 2s; com 2 a 3 rodadas passava do corte do proxy).
 * As ferramentas foram removidas na 0056.
 *
 * O QUE FALTAVA: a seção 21 continuava dizendo "use as ferramentas
 * indicadores_sla e monitoramento_os". Sem elas, o modelo pode insistir em
 * buscar um recurso inexistente — custando rodadas e às vezes travando. Aqui a
 * seção passa a apontar para o BLOCO que o hook injeta, que traz os mesmos dados
 * (e mais completos: globais, por base e por mês de uma vez).
 *
 * Também encurta a seção 21: ela tinha 4.400 caracteres e repetia a tabela 3.5,
 * que já está na 11.2. Prompt menor = primeira resposta mais rápida.
 */
migrate(
  (app) => {
    const agent = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
    if (!agent) return
    const atual = String(agent.getString('system_prompt') || '')

    const inicio = atual.indexOf('**21.1 Você tem os dados, não só o resumo.**')
    const fim = atual.indexOf('**21.2 O que são os quatro indicadores')
    if (inicio < 0 || fim < 0) return // já corrigido ou prompt diferente

    const novo211 = [
      '**21.1 Os números chegam prontos no bloco da mensagem.** Quando a pergunta envolver desempenho, indicador, SLA ou multa, o bloco INDICADORES CONTRATUAIS já vem com o acumulado global, o recorte por base e a série mensal — use-o. Não existe ferramenta de consulta neste agente: o que não estiver no bloco ou na sua memória do contrato, você diz que não tem e aponta o painel (seção 22).',
      '',
    ].join('\n')

    agent.set('system_prompt', atual.slice(0, inicio) + novo211 + atual.slice(fim))
    app.save(agent)
  },
  (app) => {
    // O rollback da 0056 devolve as ferramentas; o texto anterior não é restaurado.
  },
)
