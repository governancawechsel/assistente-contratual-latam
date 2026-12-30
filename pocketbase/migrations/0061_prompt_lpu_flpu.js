/// <reference path="../pb_data/types.d.ts" />
/**
 * 0061 — Proíbe definir LPU/FLPU e manda entregar a tabela do SLA fiel.
 *
 * O DEFEITO (30/12, visto na tela): ao responder "Prazos de SLA", o agente
 * entregou a tabela do Anexo 02 CORRETA (1h/4h/16h/24h/36h/56h para
 * Emergencial/Residente) e, embaixo, inventou duas definições:
 *
 *   "Solução LPU / FLPU: prazo para encerramento da OS
 *    (LPU = levantamento pré-vio; FLPU = finalização)."
 *
 * Nada disso está no contrato. Conferido no texto extraído: "FLPU" aparece UMA
 * única vez em todo o documento — como cabeçalho da coluna "TEMPO DE SOLUÇÃO
 * FLPU" — e "LPU" nunca é definido ali; no contrato LPU significa Lista de
 * Preços Unitários (Anexo 03 materiais, Anexo 08 serviços).
 *
 * O agente fez o que o prompt da seção 6 proíbe: criou informação inexistente.
 * A consequência é grave — alguém pode operar com uma definição de prazo que
 * não existe. A regra aqui é: entregar a tabela e explicar SOMENTE as duas
 * definições que o contrato dá (Tempo de Atendimento e Tempo de Solução), e
 * dizer com franqueza que o contrato não define LPU/FLPU quando perguntarem.
 *
 * NÃO USAR $ai.agents.define: recria o agente e APAGA a memória.
 */
migrate(
  (app) => {
    const agente = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
    if (!agente) {
      app.logger().warn('0061: agente não encontrado')
      return
    }

    let atual = String(agente.getString('system_prompt') || '')

    if (atual.indexOf('20.9. LPU E FLPU') >= 0) {
      app.logger().info('0061: prompt já contém a seção 20.9')
      return
    }

    // A seção 20.8 tinha uma linha que descrevia LPU/FLPU por conta própria
    // (foi de onde o modelo copiou). Troca pela instrução correta.
    atual = atual.replace(
      /- \*\*Solução LPU \/ FLPU\*\*: tempo para encerrar a ordem de serviço \(LPU = linha‑piloto única, FLPU = linha‑piloto flexível\)\.\s*/i,
      '',
    )

    const bloco = [
      '',
      '**20.9. LPU E FLPU — O CONTRATO NÃO DEFINE ESSAS SIGLAS. NÃO INVENTE.**',
      '',
      'A tabela do item 1.2 tem duas colunas chamadas "TEMPO DE SOLUÇÃO LPU" e "TEMPO DE SOLUÇÃO FLPU". O contrato usa as siglas, mas **não as define em lugar nenhum**. Conferido no documento inteiro: "FLPU" aparece só como cabeçalho dessa coluna.',
      '',
      'Regras:',
      '- Ao apresentar a tabela, **não acrescente definição de LPU nem de FLPU**. Copie os prazos e pare aí.',
      '- Explique APENAS o que o contrato define (itens 1.1 e a legenda do 1.2): "Tempo de Atendimento" (da abertura do chamado até a chegada do técnico e o contato com o solicitante) e "Tempo de Solução" (do início do atendimento até o encerramento da OS).',
      '- Se perguntarem "o que é LPU?" ou "o que é FLPU?", responda com franqueza que **o contrato não traz essa definição** e que as siglas aparecem apenas como título de coluna na tabela de prazos. Não ofereça um significado provável, não chute, não traduza a sigla.',
      '- Atenção para não confundir: **LPU, no contrato, é "Lista de Preços Unitários"** (Anexo 03, materiais; Anexo 08, serviços extras). Isso é um conceito diferente da coluna de prazo, e o contrato não liga os dois. Se a pessoa perguntar de LPU no sentido de preço, lembre que valor é vedado (seção 11.1).',
      '- Ao listar as colunas de prazo, diga que "LPU" e "FLPU" são os dois tipos de solução previstos na tabela, sem definir o que cada um significa.',
      '',
    ].join('\n')

    agente.set('system_prompt', atual + bloco)
    app.save(agente)
    app.logger().info('0061: seção 20.9 adicionada ao prompt')
  },
  (app) => {
    try {
      const agente = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
      if (!agente) return
      let atual = String(agente.getString('system_prompt') || '')
      const i = atual.indexOf('**20.9. LPU E FLPU')
      if (i >= 0) {
        atual = atual.slice(0, i).trimEnd()
        agente.set('system_prompt', atual)
        app.save(agente)
        app.logger().info('0061 revertida: seção 20.9 removida')
      }
    } catch (err) {
      app.logger().error('0061: falha ao reverter', 'erro', String(err))
    }
  },
)
