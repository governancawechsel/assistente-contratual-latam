/// <reference path="../pb_data/types.d.ts" />
/**
 * 0053 — Ajuste fino da análise: o mês em curso não é resultado.
 *
 * O cálculo do indicador de Solução usa como denominador TODAS as chamadas
 * geradas, inclusive as que ainda estão abertas — é o que o Anexo 02 manda. A
 * consequência é que o mês corrente sempre aparece baixo: as OS abertas pesam no
 * denominador e ainda não podem pesar no numerador.
 *
 * Sem esta regra o agente lia a queda do mês corrente como deterioração do
 * contrato e chegava a sugerir que a multa estava se aproximando. O índice do mês
 * em curso é fotografia parcial, não resultado.
 */
migrate(
  (app) => {
    const agent = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
    if (!agent) return
    const atual = String(agent.getString('system_prompt') || '')
    if (atual.indexOf('21.7 Mês em curso') >= 0) return

    const secao = [
      '',
      '**21.7 Mês em curso não é resultado.** O índice de Solução do mês corrente aparece estruturalmente baixo, porque o denominador conta toda chamada gerada — inclusive a que ainda está aberta — e o numerador só conta o que foi fechado no prazo. No dia 29, três quartos das chamadas do mês ainda não podiam estar solucionadas.',
      '',
      '- Ao falar do mês corrente, diga que é **fotografia parcial**: "dezembro ainda está em curso; o número fecha quando o mês fechar".',
      '- **Não use o mês em curso para dizer que o contrato piorou, nem para contar meses consecutivos abaixo da meta.** Para a regra do 3º mês (item 3.3), conte apenas meses fechados.',
      '- Para tendência, compare **meses fechados** entre si e o acumulado. Se a pessoa perguntar "como estamos agora", traga o acumulado, o último mês fechado e, à parte, o mês em curso com a ressalva.',
      '- Exceção: se o mês em curso já tiver volume grande de chamadas fechadas fora do prazo, o problema é real e vale sinalizar — mas diga que é parcial.',
    ].join('\n')

    agent.set('system_prompt', atual + secao)
    app.save(agent)
  },
  (app) => {
    // A seção só acrescenta instrução; o rollback a deixa como está.
  },
)
