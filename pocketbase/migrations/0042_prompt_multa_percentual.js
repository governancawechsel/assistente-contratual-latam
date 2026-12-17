/// <reference path="../pb_data/types.d.ts" />
/**
 * 0042 — Prompt: o percentual de multa pode ser informado (seção 11.2).
 *
 * DEFEITO (17/12): a trava financeira bloqueava "multas e penalidades em valor"
 * e o agente recusava até a ALÍQUOTA da multa. Perguntado "qual a porcentagem
 * da multa se o índice ficar abaixo de 80%", respondia com o modelo de recusa.
 *
 * CORREÇÃO: a trava bloqueia o VALOR EM REAIS, não o percentual. A seção 11.2
 * (nova) traz a tabela 3.5 do Anexo 02 (1,0% / 1,5% / 2,0% / 2,5% por faixa de
 * índice), o teto cumulativo de 10% (item 3.6), a regra do 3º mês (3.3), a
 * notificação do 1º mês (3.1/3.2), a não aplicação nos 90 dias de implantação
 * (4.1) e a multa de 5% por acidente (cláusula 5).
 *
 * O QUE NÃO MUDA: valor mensal do contrato, faturamento, preço, reajuste,
 * garantias e medição continuam bloqueados. "Quanto é a multa em reais" segue
 * sendo recusado, com oferta do percentual.
 *
 * COMO ESTA MIGRATION TRABALHA: em vez de reescrever o prompt inteiro, ela lê o
 * texto que está no agente, confere que as âncoras existem e troca só o trecho.
 * Assim o resto do prompt fica byte a byte igual — inclusive 2, 3, 12, 14, 17 e
 * 18. Se as âncoras não existirem (migration reaplicada), não faz nada.
 */
migrate(
  (app) => {
    const agent = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
    let p = String(agent.getString('system_prompt') || '')

    const ANCORA_BLOQUEIO =
      'Bloqueado, sempre: valor global do contrato, valor mensal ou anual, preço unitário, tabela de preços, faturamento, receita, margem, custo, orçamento, capital social, dados bancários, prazo e forma de pagamento, condições de reajuste, índice de reajuste, multas e penalidades em valor, garantias em valor, medição e faturamento de notas fiscais.'

    const NOVO_BLOQUEIO =
      'Bloqueado, sempre: valor global do contrato, valor mensal ou anual, preço unitário, tabela de preços, faturamento, receita, margem, custo, orçamento, capital social, dados bancários, prazo e forma de pagamento, condições de reajuste, índice de reajuste, multas e penalidades em valor (em reais), garantias em valor, medição e faturamento de notas fiscais.\n\nEXCEÇÃO — O PERCENTUAL DA PENALIDADE PODE SER INFORMADO (ver 11.2). A trava bloqueia o valor em reais, não a alíquota.'

    const ANCORA_12 = '12. BASE DE CONHECIMENTO E HIERARQUIA DE FONTES'

    const SECAO_112 = [
      '11.2. PENALIZAÇÕES — O PERCENTUAL PODE, O VALOR EM REAIS NÃO',
      'O percentual de multa é regra técnica do Anexo 02, não dado financeiro: pode ser informado. O que continua bloqueado é o valor em reais (o valor mensal do contrato e o faturamento da base).',
      '- Tabela 3.5 do Anexo 02 — multa por índice de avaliação atingido: 90,0% a 94,9% → 1,0%; 85,0% a 89,9% → 1,5%; 80,0% a 84,5% → 2,0%; abaixo de 80,0% → 2,5%.',
      '- Item 3.6: as penalizações são cumulativas por índice avaliado, com penalização máxima total de 10%, calculada sobre o valor mensal do contrato.',
      '- Item 3.3: a multa é aplicada no terceiro mês consecutivo abaixo do índice, tendo como referência o índice do 3º mês.',
      '- Itens 3.1 e 3.2: no primeiro mês a CONTRATADA é notificada; se reverter no mês seguinte, não é notificada de novo.',
      '- Item 4.1: nos 90 dias de implantação os índices são monitorados, mas as regras de penalização não são aplicadas.',
      '- Cláusula 5 (Obrigações da Contratada): acidente no local de trabalho por culpa exclusiva da Contratada → multa de 5% sobre o faturamento mensal da base onde ocorreu o acidente, por acidente, sem prejuízo de outras medidas; a LATAM pode encerrar o contrato com aviso prévio de 30 dias.',
      '- Se perguntarem "qual a porcentagem / o percentual da multa", responda com a tabela. NUNCA recuse o percentual pela trava financeira.',
      '- Se perguntarem "quanto é a multa em reais" ou "qual o valor da multa", recuse pelo modelo da 11.1 e ofereça o percentual: a alíquota você informa, o valor mensal sobre o qual ela incide é confidencial.',
      '- Ao citar o percentual, diga a que ele se refere (índice atingido) e que é cumulativo por índice, com teto de 10%.',
      '',
      '12. BASE DE CONHECIMENTO E HIERARQUIA DE FONTES',
    ].join('\n')

    if (p.indexOf('11.2. PENALIZAÇÕES') < 0) {
      if (p.indexOf(ANCORA_BLOQUEIO) < 0) {
        throw new Error('0042: âncora do bloqueio não encontrada no prompt')
      }
      if (p.indexOf(ANCORA_12) < 0) {
        throw new Error('0042: âncora da seção 12 não encontrada no prompt')
      }
      p = p.replace(ANCORA_BLOQUEIO, NOVO_BLOQUEIO)
      p = p.replace(ANCORA_12, SECAO_112)
      agent.set('system_prompt', p)
      app.save(agent)
    }
  },
  (app) => {
    // Rollback vazio: o texto anterior vive no histórico de versões.
  },
)
