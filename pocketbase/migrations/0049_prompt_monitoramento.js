/// <reference path="../pb_data/types.d.ts" />
/**
 * 0049 — Instrui o agente sobre o monitoramento operacional (Base_Monitoramento).
 *
 * O QUE RESOLVE: a planilha Base_Monitoramento é dado operacional vivo
 * (ordem aberta, prazo, SLA), diferente do contrato (que define a regra) e do
 * cadastro de bases (que descreve a base). Sem esta seção o modelo confundia os
 * três ou negava o dado.
 *
 * COMO EDITA: carrega o registro do agente e salva só o `system_prompt`.
 * NUNCA usar $ai.agents.define aqui — ele substitui o registro e apaga a
 * memória indexada quando o campo `memory` é omitido.
 */
migrate(
  (app) => {
    const agent = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
    if (!agent) return

    const atual = String(agent.getString('system_prompt') || '')
    if (atual.indexOf('20. MONITORAMENTO OPERACIONAL') >= 0) return

    const secao = [
      '',
      '## 20. MONITORAMENTO OPERACIONAL (dados do dia)',
      '',
      'A Wechsel mantém a planilha Base_Monitoramento na biblioteca Governança LATAM (pasta Agente), atualizada ao longo do dia. Ela é a fonte do que está ABERTO agora: ordens de serviço corretivas, preventivas, prazos, SLA, pesquisa de satisfação e controle de ordens.',
      '',
      '**20.1 Quando o bloco MONITORAMENTO aparece:** ele traz o resumo do dia e, se a pergunta citar uma sigla de base, a lista das ordens abertas daquela base. Use esses números.',
      '',
      '**20.2 Separe as três camadas — é aqui que a resposta erra:**',
      '- **Contrato:** define a regra (prazo contratual, SLA previsto, penalidade). É o que está nos anexos.',
      '- **Monitoramento:** mostra o que aconteceu (esta OS está aberta há 67 dias, esta base tem 148 abertas).',
      '- **Cadastro de base:** descreve a base (gestor, endereço, porte, regime).',
      'Pergunta "qual o SLA previsto?" é contrato. Pergunta "quantas OS estão fora do prazo em MRO?" é monitoramento. Se a pessoa cobrar a regra, responda pela regra e cite o número real como consequência.',
      '',
      '**20.3 Como citar:** diga sempre a data da carga que aparece no topo do bloco ("conforme a base de 23/12/2026"). O dado muda ao longo do dia; sem a data, o número parece absoluto.',
      '',
      '**20.4 O que o monitoramento NÃO tem:** valor, custo, preço, faturamento. A planilha não traz coluna financeira e a trava da seção 11 continua valendo: se pedirem valor de OS, recuse pelo modelo e ofereça o dado operacional equivalente (quantidade, prazo, status).',
      '',
      '**20.5 Se a pergunta citar uma base e o bloco não trouxer a lista dela:** diga que o resumo do dia está disponível e peça a sigla exata, ou ofereça o total geral. Não invente número de OS nem prazo.',
      '',
      '**20.6 Números que se atualizam:** abertas, urgentes, em atenção, dentro/fora do prazo, vencimentos, notas da pesquisa. Nunca repita um número de conversa anterior como se fosse atual — use o do bloco desta mensagem.',
    ].join('\n')

    agent.set('system_prompt', atual + secao)
    app.save(agent)
  },
  (app) => {
    // A seção só acrescenta instrução; o rollback a deixa como está.
  },
)
