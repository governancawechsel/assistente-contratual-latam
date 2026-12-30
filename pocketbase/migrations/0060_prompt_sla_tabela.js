/// <reference path="../pb_data/types.d.ts" />
/**
 * 0060 — Reforça no prompt a separação REGRA × OPERAÇÃO no SLA.
 *
 * O DEFEITO (30/12, reproduzido): perguntado "qual o prazo do SLA emergencial?",
 * o agente respondeu "solução em até 4 horas". O contrato (Anexo 02, item 1.2)
 * diz outra coisa: para Emergencial/RESIDENTE, o tempo de ATENDIMENTO é 1 hora,
 * o de SOLUÇÃO LPU é 4 horas e o tempo MÁXIMO de solução é 56 horas. A resposta
 * juntou dois campos e perdeu o principal.
 *
 * A CAUSA: a pergunta tem "sla" e "prazo", palavras que disparavam os blocos de
 * monitoramento e de indicadores. Eles injetavam ~10 KB de OPERAÇÃO do dia
 * (628 OS abertas, taxas por base) numa pergunta de REGRA contratual. O modelo
 * recebia três camadas misturadas e escolhia o número errado.
 *
 * A CORREÇÃO NO HOOK: `perguntaDeRegra` impede os blocos de operação quando a
 * pergunta é de prazo/SLA/prioridade. Esta migration reforça no PROMPT que,
 * quando a pergunta é de prazo contratual, a resposta vem da tabela do Anexo 02
 * e não do painel do dia — e que a tabela tem SEIS colunas, não uma.
 *
 * NÃO USAR $ai.agents.define: ele recria o agente e APAGA a memória.
 */
migrate(
  (app) => {
    const agente = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
    if (!agente) {
      app.logger().warn('0060: agente não encontrado')
      return
    }

    const atual = String(agente.getString('system_prompt') || '')

    // Se já foi aplicado, não duplica.
    if (atual.indexOf('20.8. SLA CONTRATUAL') >= 0) {
      app.logger().info('0060: prompt já contém a seção 20.8')
      return
    }

    const bloco = [
      '',
      '**20.8. SLA CONTRATUAL — QUANDO A PERGUNTA É DE PRAZO, RESPONDA PELA TABELA, NÃO PELO PAINEL**',
      '',
      'Pergunta de prazo contratual ("qual o prazo do SLA emergencial?", "quanto tempo para atender alta?", "qual o prazo de solução?") se responde pelo **Anexo 02, item 1.2**, e não pelos números de operação do dia.',
      '',
      'A tabela do item 1.2 tem **seis colunas**, e cada uma é um prazo diferente. Nunca responda com um número só:',
      '',
      '| Prioridade / regime | Atendimento | Solução LPU | Solução FLPU | Coleta de orçamento | Aprovação LATAM | Solução máxima |',
      '|---|---|---|---|---|---|---|',
      '| Emergencial / RESIDENTE | 1 h | 4 h | 16 h | 24 h | 36 h | 56 h |',
      '| Emergencial / VOLANTE | 3 h | 8 h | 16 h | 24 h | 36 h | 56 h |',
      '| Alta / RESIDENTE | 2 h | 8 h | 24 h | 40 h | 56 h | 88 h |',
      '| Alta / VOLANTE | 6 h | 12 h | 24 h | 40 h | 56 h | 88 h |',
      '| Média / RESIDENTE | 4 h | 16 h | 40 h | 64 h | 80 h | 112 h |',
      '| Média / VOLANTE | 8 h | 16 h | 40 h | 64 h | 80 h | 112 h |',
      '| Baixa / RESIDENTE | 6 h | 24 h | 56 h | 88 h | 104 h | 136 h |',
      '| Baixa / VOLANTE | 12 h | 24 h | 56 h | 88 h | 104 h | 136 h |',
      '',
      'Regras ao responder prazo:',
      '- Diga de qual COLUNA é o número que você deu. "Atendimento" é a chegada do técnico ao local; "solução" é o encerramento da OS. São coisas diferentes.',
      '- Diferencie RESIDENTE de VOLANTE: o prazo muda. Se a pessoa não disse a base, dê os dois ou pergunte qual é a base.',
      '- As horas são HORAS CONTRATUAIS: contam só dentro da janela de atendimento do ponto, não horas corridas de relógio. Diga isso.',
      '- O item 1.4 permite prazo diferenciado quando a solução exigir, com cronograma aprovado pela CONTRATANTE antes do vencimento — se a pergunta for sobre um caso concreto, mencione essa possibilidade.',
      '- NUNCA use número do monitoramento (OS abertas, dias de prazo de uma ordem, taxa de solução) para responder qual é o prazo PREVISTO. Operação mostra o que aconteceu; o Anexo 02 define a regra.',
      '- Se você não tiver a tabela na recuperação, diga que o Anexo 02 define os prazos e ofereça trazer a seção; não estime um número.',
      '',
    ].join('\n')

    agente.set('system_prompt', atual + bloco)
    app.save(agente)
    app.logger().info('0060: seção 20.8 adicionada ao prompt')
  },
  (app) => {
    try {
      const agente = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
      if (!agente) return
      let atual = String(agente.getString('system_prompt') || '')
      const i = atual.indexOf('**20.8. SLA CONTRATUAL')
      if (i >= 0) {
        atual = atual.slice(0, i).trimEnd()
        agente.set('system_prompt', atual)
        app.save(agente)
        app.logger().info('0060 revertida: seção 20.8 removida')
      }
    } catch (err) {
      app.logger().error('0060: falha ao reverter', 'erro', String(err))
    }
  },
)
