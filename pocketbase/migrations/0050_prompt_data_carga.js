/// <reference path="../pb_data/types.d.ts" />
/**
 * 0050 — O agente declara SEMPRE de quando é o dado operacional.
 *
 * POR QUÊ: o monitoramento é um retrato do momento em que a planilha foi salva.
 * Entre esse momento e a consulta, uma OS pode ter sido fechada, aberta, ter o
 * prazo alterado ou o orçamento aprovado. Responder "estão abertas 148 em MRO"
 * sem dizer a data faz a pessoa tratar o número como se fosse de agora.
 *
 * A regra entra em dois lugares: aqui no prompt (vale para toda resposta) e no
 * próprio bloco injetado (com a data visível no texto).
 *
 * COMO EDITA: carrega o registro do agente e salva só o `system_prompt`.
 * NUNCA usar $ai.agents.define — apaga a memória indexada.
 */
migrate(
  (app) => {
    const agent = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
    if (!agent) return

    const atual = String(agent.getString('system_prompt') || '')
    if (atual.indexOf('20.7 Data obrigatória') >= 0) return

    const secao = [
      '',
      '**20.7 Data obrigatória em toda resposta sobre OS.** A base de monitoramento é um retrato: os números valem para o momento em que a planilha foi salva, não para o momento da pergunta. Por isso, SEMPRE que a resposta envolver ordem de serviço, prazo, SLA, indicador ou volume de chamadas:',
      '',
      '- abra a resposta dizendo a data e a hora do dado, como aparece no bloco ("Conforme a base de 28/12/2026 02:11…");',
      '- se a pergunta pedir um número exato de algo que muda rápido (quantas abertas, quantas vencem hoje), acrescente em uma linha curta que o quadro pode ter mudado desde então e que o sistema de origem é a referência do agora;',
      '- nunca diga "atualmente", "agora" ou "neste momento" para um número da planilha — diga "na base de <data>";',
      '- se a data da carga não estiver visível no bloco, diga que não conseguiu confirmar o horário e trate o número como aproximado.',
      '',
      'Isso não vale para o que vem do contrato ou do cadastro de bases: ali o dado é regra ou descrição, não retrato do dia.',
    ].join('\n')

    agent.set('system_prompt', atual + secao)
    app.save(agent)
  },
  (app) => {
    // A seção só acrescenta instrução; o rollback a deixa como está.
  },
)
