/// <reference path="../pb_data/types.d.ts" />
/**
 * Memória do agente assistente-contratual: ficha resumida das bases que
 * operam em regime RESIDENTE (com plantão), no Anexo 05.
 *
 * Por que existe: no quadro completo do Anexo 05 (fonte de texto da migration
 * 0010) a linha de cada base é longa, e perguntas diretas sobre uma base
 * específica (por exemplo GRU) não recuperavam o trecho. Esta ficha repete a
 * informação em formato curto, uma entrada por base, com o nome da base e o
 * código IATA em destaque.
 *
 * putMemories faz upsert por (type, payload_key): reexecutar é no-op.
 * Nenhum dado financeiro.
 */
const TEXTO = [
  'ANEXO 05 — FICHA DAS BASES EM REGIME RESIDENTE (com plantão).',
  'Fonte: quadro de bases do contrato Wechsel × LATAM. Regime, plantão, headcount e porte de cada base residente.',
  '',
  '## GRU — Guarulhos (+ Cooler + CML)',
  '- Base GRU (Guarulhos, incluindo Cooler e CML): regime RESIDENTE, plantão 24h x 7 dias.',
  '- Classificação SUPER HUB; porte Hub; headcount LATAM 6.000; área 92.967 m².',
  '- Guarulhos é a base de maior porte do contrato e a única com o Cooler em escopo de ronda semanal.',
  '',
  '## Demais bases residentes',
  '- MRO — São Carlos: RESIDENTE, plantão 24h x 7 dias; porte Grande; headcount 1.873; área 171.500 m².',
  '- CGH — Complexo CGH (Aeroporto/Teca/MW/GSE): RESIDENTE, plantão 24h x 7 dias; porte Grande; headcount 1.594; área 21.400 m².',
  '- CONGONHAS — Complexo CGH: RESIDENTE, plantão 24h x 7 dias; porte Grande; headcount 2.000; área 766 m².',
  '- ACAD — Academia de Serviços: RESIDENTE, plantão 24h x 7 dias; porte Prédio Corporativo; headcount 700; área 14.827 m².',
  '- EZ TOWER: RESIDENTE, plantão 24h x 7 dias; porte Prédio Corporativo; headcount 400; área 1.800 m².',
  '- BSB — Brasília: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte HUB; headcount 1.458; área 12.153,37 m².',
  '- SDU — Santos Dumont: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte HUB; headcount 481; área 3.577 m².',
  '- GIG — Galeão: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte Grande; headcount 454; área 3.945,09 m².',
  '- POA — Porto Alegre: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte Grande; headcount 441; área 3.895,16 m².',
  '- CWB — Curitiba: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte Grande; headcount 380; área 2.218,87 m².',
  '- FOR — Fortaleza: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte HUB; headcount 283; área 6.082,3 m².',
  '- MAO — Manaus: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte Grande; headcount 230; área 14.549,07 m².',
  '- VCP — Campinas (Viracopos): RESIDENTE, plantão 8h às 17h, segunda a sexta; porte Média; headcount 204; área 5.741,61 m².',
  '- REC — Recife: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte Grande; headcount 177; área 4.336,9 m².',
  '- SSA — Salvador: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte Grande; headcount 173; área 3.048,7 m².',
  '- CNF — Confins: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte Grande; headcount 159; área 1.208,74 m².',
  '- FLN — Florianópolis: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte Média; headcount 118; área 1.446 m².',
  '- BEL — Belém: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte Grande; headcount 112; área 4.161 m².',
  '- PLU — Pampulha: RESIDENTE, plantão 8h às 17h, segunda a sexta; porte Pequena; headcount 17; área 1.396 m².',
  '',
  '## Regra de regime',
  '- Todas as demais bases do contrato são VOLANTE e não têm plantão.',
  '- As rondas do Anexo 06 se aplicam às bases com equipe fixa, ou seja, às bases residentes.',
].join('\n')

migrate(
  (app) => {
    $ai.agents.putMemories(app, 'assistente-contratual', [
      {
        type: 'text',
        payload: {
          title:
            'Anexo 05 — Ficha das bases residentes: GRU (Guarulhos), MRO, CGH, BSB, SDU, GIG, POA e demais bases com plantão',
          text: TEXTO,
        },
      },
    ])
  },
  (app) => {
    $ai.agents.deleteMemories(app, 'assistente-contratual', [
      { type: 'text', payload: { text: TEXTO } },
    ])
  },
)
