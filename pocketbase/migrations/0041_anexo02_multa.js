/// <reference path="../pb_data/types.d.ts" />
/**
 * 0041 — Anexo 02: a tabela 3.5 de multa entra na memória.
 *
 * DEFEITO (reportado pelo dono, 17/12): perguntado "qual a porcentagem da multa
 * se o índice ficar abaixo de 80%", o agente recusava com a trava financeira.
 * A fonte do Anexo 02 em memória dizia, literalmente, que a tabela 3.5 "é
 * conteúdo financeiro/comercial, fora desta base" — então o modelo não tinha o
 * percentual e ainda aplicava a trava por cima.
 *
 * O QUE A TABELA DIZ (contrato assinado, pág. 117, item 3.5):
 *   90,0% a 94,9%  -> 1,0%
 *   85,0% a 89,9%  -> 1,5%
 *   80,0% a 84,5%  -> 2,0%
 *   Abaixo de 80,0% -> 2,5%
 * Item 3.6: penalizações cumulativas por índice avaliado, máximo total de 10%,
 * calculado sobre o valor mensal do contrato. Item 4.1: nos 90 dias de
 * implantação os índices são monitorados, mas as regras de penalização NÃO são
 * aplicadas.
 *
 * O QUE MUDA: a alíquota (o percentual) passa a ser informável. O que continua
 * sob a trava é o VALOR em reais — o valor mensal do contrato e, portanto, a
 * multa em reais. O percentual é regra técnica do Anexo 02, não dado financeiro.
 *
 * COMO TROCA A FONTE: a fonte antiga é localizada pelo `payload_key` (SHA-256 do
 * texto) e apagada; a nova entra por putMemories. Não é preciso reenviar o texto
 * antigo inteiro.
 */
migrate(
  (app) => {
    const CHAVE_ANTIGA = '6cef3f9c7e0b594ba8c02d6a0f74e601deb54213e301b52863589d0c789e6506'

    const velhas = app.findRecordsByFilter(
      '_agent_memory_sources',
      'payload_key = "' + CHAVE_ANTIGA + '"',
      '',
      1,
      0,
    )
    for (let i = 0; i < velhas.length; i++) {
      app.delete(velhas[i])
    }

    const NOVO = [
      'ANEXO 02 — NÍVEIS DE SERVIÇO (SLA). Fonte: contrato Wechsel × LATAM, Anexo 02.',
      '',
      '## 1. Índices de atendimento',
      '- Solução: ≥ 95% dos chamados devem ser solucionados dentro dos prazos acordados.',
      '- Programação Preventiva: ≥ 95% da programação deve ser atendida no período.',
      '- Aging de Chamados: 100% dos chamados não solucionados no prazo acordado devem ser solucionados dentro de 20 (vinte) dias, em relação à data final estabelecida no indicador de atendimento.',
      '- Satisfação: ≥ 95% de avaliação positiva.',
      'NOTA: na medição dos níveis de serviço são contabilizadas as ordens de serviço (OS) abertas pelos clientes internos e as OS geradas proativamente pela mantenedora e equipe de Infraestrutura Predial.',
      '',
      '## 1.1 Quatro níveis de prioridade (item 1.1.1)',
      '- Emergencial: ocorrências que comprometam a imagem da CONTRATANTE ou que interrompam as atividades do site ou da aviação. Departamentos: Check-In, Lojas LATAM e LATAM Cargo, salas HVC, DOV, DO, Salas VIP, CCOA, Presidência e sala do conselho. Situação: abastecimento de água, fornecimento de energia elétrica, funcionamento de portas, ar condicionado e sistemas de esgoto. Notificação: órgão público ou aeroportuário.',
      '- Prioridade Alta: ocorrências que comprometam o funcionamento do ponto de atendimento ou que acarretem risco iminente de impedimento (áreas críticas). Departamentos: Trouble Shooting (TS), Escala de Voo, Coordenação de Voo, Manutenção de Aeronaves, Recex, Check-Out, CCOA. Equipamentos: geradores, no-breaks, quadros elétricos, equipamentos de refrigeração, portões de acesso, cabines elétricas, centrais de incêndio, esteiras, balanças, elevadores, compressores, portas automáticas. Posição: todos os locais por onde os clientes da CONTRATANTE circulam (linha de frente).',
      '- Prioridade Média: ocorrências corriqueiras que não comprometam o funcionamento do ponto de atendimento. Equipamentos: instalações sanitárias e instalações elétricas.',
      '- Prioridade Baixa: demais ocorrências; todos os serviços que não estão contemplados em nenhuma das classificações acima.',
      '',
      '## 1.2 Tabela de SLA — prazos em HORAS CONTRATUAIS',
      'Colunas, na ordem: tempo de atendimento; tempo de solução LPU; tempo de solução FLPU; tempo de coleta de orçamento; tempo de aprovação LATAM; tempo máximo de solução.',
      '- Emergencial / RESIDENTE: 01 hora; 04 horas; 16 horas; 24 horas; 36 horas; 56 horas.',
      '- Emergencial / VOLANTE: 03 horas; 08 horas; 16 horas; 24 horas; 36 horas; 56 horas.',
      '- Alta / RESIDENTE: 02 horas; 08 horas; 24 horas; 40 horas; 56 horas; 88 horas.',
      '- Alta / VOLANTE: 06 horas; 12 horas; 24 horas; 40 horas; 56 horas; 88 horas.',
      '- Média / RESIDENTE: 04 horas; 16 horas; 40 horas; 64 horas; 80 horas; 112 horas.',
      '- Média / VOLANTE: 08 horas; 16 horas; 40 horas; 64 horas; 80 horas; 112 horas.',
      '- Baixa / RESIDENTE: 06 horas; 24 horas; 56 horas; 88 horas; 104 horas; 136 horas.',
      '- Baixa / VOLANTE: 12 horas; 24 horas; 56 horas; 88 horas; 104 horas; 136 horas.',
      'Exemplo de leitura: para prioridade Emergencial em base com equipe RESIDENTE, o tempo máximo de solução é de 56 horas contratuais e o tempo de atendimento é de 1 hora contratual.',
      '',
      '## Definições dos prazos',
      '- Horas contratuais: somatória das horas corridas desde a solicitação, expurgando as horas fora do período de atendimento do ponto. Exemplo: ponto atendido das 08h00 às 18h00 de segunda a sexta só computa, para prazos, as horas dentro desse período, a partir da abertura da OS.',
      '- Tempo de atendimento: das horas contratuais, o tempo desde a abertura do chamado até a chegada do técnico ao local e o contato com o solicitante; registrado na OS assinada pelo solicitante.',
      '- Tempo de solução: das horas contratuais, o tempo desde o início do atendimento até o encerramento da OS; registrado na OS assinada pelo solicitante.',
      '- Item 1.4: quando o tempo de solução exigir prazos diferenciados, a CONTRATADA informa o cronograma para aprovação da CONTRATANTE antes de vencer o prazo do item 1.2, e esse novo prazo passa a balizar a medição dos índices.',
      '',
      '## 2. Programação preventiva',
      '- 2.1 Todas as atividades de manutenção preventiva solicitadas no contrato e pelo fabricante dos ativos devem ser cumpridas dentro do prazo; o índice é Total de Preventivas Executadas dividido por Total de Preventivas Programadas.',
      '- 2.2 A CONTRATADA informa mensalmente à CONTRATANTE a programação da manutenção preventiva do mês subsequente, por localidade e especialidade.',
      '',
      '## 2.3 Aging de chamados',
      '- 2.3.1 Chamados corretivos não atendidos dentro dos prazos do item 1.2 devem ser solucionados em até 20 (vinte) dias, em relação à data final estabelecida no indicador de atendimento.',
      '',
      '## 2.4 Pesquisa de satisfação (opções da OS)',
      '- Ótimo: problema solucionado / a prestação superou a expectativa.',
      '- Bom: problema solucionado / a prestação atendeu a expectativa.',
      '- Regular: problema solucionado / a prestação não atendeu a expectativa.',
      '- Insatisfatório: problema não solucionado / a prestação não atendeu a expectativa.',
      '- 2.5 O índice é o total de OS com avaliação positiva (ótimo e bom) dividido pelo total de OS avaliadas.',
      '- 2.6.1 Os índices são monitorados semanalmente e consolidados mensalmente.',
      '',
      '## 3. Penalizações — regra de aplicação e tabela de multa',
      '- 3.1 No descumprimento de indicador, a CONTRATADA é notificada no primeiro mês.',
      '- 3.2 Se reverter os índices no mês subsequente ao da notificação, não é notificada novamente.',
      '- 3.3 No terceiro mês consecutivo sem atender os índices, é multada (não reembolsável), respeitando o percentual da tabela 3.5 e tendo como referência o índice do 3º mês abaixo do SLA.',
      '',
      '### 3.5 Tabela de multa (percentual de penalização por índice de avaliação atingido)',
      '| Índice de Avaliação Atingido | Penalização |',
      '|---|---|',
      '| 90,0% a 94,9% | 1,0% |',
      '| 85,0% a 89,9% | 1,5% |',
      '| 80,0% a 84,5% | 2,0% |',
      '| Abaixo de 80,0% | 2,5% |',
      '',
      '- 3.6 As penalizações são cumulativas por índice avaliado, sendo a penalização máxima total de 10%, calculada sobre o valor mensal do contrato.',
      '- 4.1 Implantação: o prazo de implantação é de 90 (noventa) dias. Durante esse período os índices são monitorados, mas as regras de penalização do item 3 não são aplicadas.',
      '- 4.2 Após 90 dias do início do contrato, todos os índices passam a vigorar em sua plenitude.',
      '',
      'NOTA DE LEITURA: a tabela 3.5 é o PERCENTUAL de multa (a alíquota), não o valor em reais. O valor da multa é o percentual aplicado sobre o valor mensal do contrato — esse valor mensal segue a trava financeira. Os percentuais desta tabela podem ser informados.',
      '',
    ].join('\n')

    $ai.agents.putMemories(app, 'assistente-contratual', [
      {
        type: 'text',
        payload: {
          title:
            'Anexo 02 — Níveis de Serviço (SLA): índices, quatro níveis de prioridade, tabela de prazos e tabela 3.5 de multa (percentual)',
          text: NOVO,
        },
      },
    ])
  },
  (app) => {
    // Rollback: remove a fonte nova; a antiga volta pela migration 0010.
  },
)
