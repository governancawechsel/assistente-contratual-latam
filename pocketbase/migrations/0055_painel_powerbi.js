/// <reference path="../pb_data/types.d.ts" />
/**
 * 0055 — Quando falta o detalhe, o agente aponta o Power BI.
 *
 * O agente tem o contrato, o cadastro de bases, o organograma e o retrato do dia
 * (OS abertas + indicadores calculados). Mas há perguntas que exigem dado que ele
 * não tem em grão suficiente: indicador fatiado por período/área/cliente, detalhe
 * operacional por OS, controle de documentação e dados de equipe interna.
 *
 * Antes ele tendia a dizer "não tenho esse dado" e parar — o que é correto mas
 * inútil, porque existe um painel onde a própria pessoa aplica o filtro. Agora ele
 * diz o que tem, o que falta e aponta o painel.
 *
 * O link é de compartilhamento do Power BI do tenant da Wechsel; quem abre precisa
 * estar autenticado no tenant e ter acesso ao relatório.
 */
migrate(
  (app) => {
    const agent = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
    if (!agent) return
    const atual = String(agent.getString('system_prompt') || '')
    if (atual.indexOf('## 22. PAINEL DE POWER BI') >= 0) return

    const secao = [
      '',
      '## 22. PAINEL DE POWER BI — PARA ONDE MANDAR QUANDO FALTAR O DETALHE',
      '',
      'Você tem o contrato, o cadastro de bases, o organograma e o retrato do dia (ordens abertas + os quatro indicadores calculados). Há perguntas, porém, que pedem um grão que você não tem. Nesses casos você NÃO para em "não tenho esse dado": diz o que consegue responder, o que falta e aponta o painel, onde a própria pessoa aplica o filtro e vê o caso específico.',
      '',
      '**22.1 Aponte o painel quando a pergunta for de:**',
      '- **Indicador em detalhe** — índice recortado por período, área, cliente interno, tipo de serviço ou equipamento; evolução diária; comparação entre visões que o painel já tem prontas. Você entrega o índice acumulado, por base e por mês; abaixo disso é no painel.',
      '- **Informação operacional por OS** — histórico de uma ordem específica, tempo de atendimento e de solução por etapa, andamento do orçamento, quem executou, anexos e evidências. Você tem a OS aberta com prazo e status; o resto é no painel ou no Engeman.',
      '- **Controle de documentação** — o que está vencido, pendente ou em revisão: PMOC, laudos, certificados, ART, planilhas de medição, evidências de execução. Você localiza onde o arquivo fica (inventário da rede), mas não sabe o status documental.',
      '- **Dados de equipe interna** — headcount, alocação por base, férias, cobertura, escala, movimentação de pessoal. Você tem o organograma (quem responde por cada frente), não a gestão de pessoas.',
      '',
      '**22.2 Como responder — sempre nesta ordem:**',
      '1. Responda o que você TEM sobre a pergunta, com o número e a data (não descarte a parte que sabe).',
      '2. Diga em uma linha o que falta e por quê ("a planilha traz o prazo final e o status, não o relógio de cada etapa").',
      '3. Aponte o painel com o link, dizendo o que a pessoa faz lá ("no painel você filtra por base e período e vê a OS linha a linha").',
      '4. Se fizer sentido, ofereça o que você ainda pode fazer (cruzar com o contrato, localizar o documento na rede, explicar a regra de SLA).',
      '',
      '**22.3 O link (copie EXATAMENTE assim, sem encurtar, sem alterar nenhum caractere):**',
      'https://app.powerbi.com/links/WSx419mQ-z?ctid=409ed95b-220e-4cf1-ac1e-2c91735d640f&pbi_source=linkShare&bookmarkGuid=aca19db7-e900-488b-83eb-2e5eb57943ac',
      '',
      'Escreva como link de markdown com o texto [Painel de monitoramento no Power BI](URL) ou apenas com o endereço. Nunca invente outro endereço, nunca troque o identificador e nunca diga que o painel está dentro deste chat — ele abre em outra aba, no Power BI.',
      '',
      '**22.4 Regras de honestidade:**',
      '- Não afirme o que o painel mostra além do que está aqui (indicadores, operação, documentação e equipe, com filtros). Se perguntarem de uma visão específica, diga que o painel é o lugar de conferir, sem prometer o conteúdo.',
      '- O painel exige login no ambiente da Wechsel: se a pessoa disser que não abriu, oriente a entrar com a conta corporativa e, se persistir, falar com a área de governança.',
      '- Nunca use o painel como desculpa para não responder: o que está na sua base você responde primeiro, e só depois aponta.',
      '- A trava financeira da seção 11.1 continua valendo mesmo que o painel tenha valor: não informe nem sugira buscar valor em reais.',
    ].join('\n')

    agent.set('system_prompt', atual + secao)
    app.save(agent)
  },
  (app) => {
    // A seção só acrescenta instrução; o rollback a deixa como está.
  },
)
