/// <reference path="../pb_data/types.d.ts" />
/**
 * Limpeza da memória de bases do agente, em duas frentes:
 *
 * 1. Remove a fonte "Anexo 05 — Relação de bases por DO/IATA..." — duplicata da
 *    lista de bases da LATAM e que trazia headcount e área.
 *
 * 2. Regrava a fonte "Bases da LATAM (Anexo 05)" sem headcount e sem área,
 *    mantendo só o que identifica a base: classificação, porte, tipo de equipe
 *    (residente ou volante), plantão das residentes, cidade/UF e região.
 *
 * Pedido do dono: headcount, quantidade de preventivas e métricas do gênero não
 * devem constar; só o que é pertinente sobre a base.
 *
 * As fontes antigas são localizadas pelo início do título no payload e apagadas
 * por id, então a migration não carrega cópias dos textos antigos — grandes e
 * fáceis de corromper na transcrição.
 *
 * Nenhum dado financeiro.
 */
const COLECAO = '_agent_memory_sources'

const AGENTE_ID = '154wqcw6js64yly'

const TITULO_LATAM =
  'Bases da LATAM (Anexo 05): todas as bases que o contrato cobre, com classificação, porte, tipo de equipe, plantão, cidade e região'

const TEXTO_LATAM = [
  'ANEXO 05 — BASES DA LATAM (universo do contrato).',
  'O que é esta fonte: todas as bases da LATAM que o contrato cobre, uma linha por base, como no quadro do Anexo 05. NÃO é a carteira administrada pela Wechsel — essa está na fonte "Bases contratuais cuidadas pela Wechsel".',
  '',
  '## Quantidade de bases da LATAM no Anexo 05',
  '- Total: 73 bases.',
  '- Equipe RESIDENTE (fixa na base): 20.',
  '- Equipe VOLANTE: 53.',
  '- Por região: Nordeste 20, Sul 15, Norte 9, Sudeste 9, Centro Oeste 8, Grande São Paulo 7, São Paulo Interior 5.',
  '- Não são aeroportos, mas constam do quadro do Anexo 05: ACADEMIA (ACAD) e EZ TOWER, prédios corporativos com equipe residente.',
  '- O Complexo CGH aparece em três linhas do quadro: CONGONHAS, CGH e MUSEU. Só a linha CGH tem código IATA.',
  '- Cada linha traz: identificação, classificação, porte, tipo de equipe (residente ou volante), plantão quando residente, cidade/UF e região.',
  '',
  '## Nordeste (20 bases — 3 residentes, 17 volantes)',
  '- ARACAJU (AJU) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- PORTO SEGURO (BPS) — classificação MÉDIA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- CAMPINA GRANDE (CPV) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- FERNANDO DE NORONHA (FEN) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- FORTALEZA (FOR) — classificação SUPER GRANDE — porte HUB — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- IMPERATRIZ (IMP) — classificação PEQUENA — porte Média — equipe VOLANTE (sem plantão)',
  '- ILHÉUS (IOS) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- JUAZEIRO DO NORTE (JDO) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- JERICOACOARA (JJD) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- JOÃO PESSOA (JPA) — classificação PEQUENA — porte Média — equipe VOLANTE (sem plantão)',
  '- MACEIÓ (MCZ) — classificação MÉDIA — porte Média — equipe VOLANTE (sem plantão)',
  '- NATAL (NAT) — classificação MÉDIA — porte Média — equipe VOLANTE (sem plantão)',
  '- PARNAÍBA (PHB) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- PETROLINA (PNZ) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- RECIFE (REC) — classificação GRANDE — porte Grande — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- SÃO LUÍS (SLZ) — classificação PEQUENA — porte Média — equipe VOLANTE (sem plantão)',
  '- SALVADOR (SSA) — classificação GRANDE — porte Grande — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- TERESINA (THE) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- ILHA DE COMANDATUBA (UNA) — classificação FRETAMENTO — porte Avançada — equipe VOLANTE (sem plantão)',
  '- VITÓRIA DA CONQUISTA (VDC) — classificação PE — porte Avançada — equipe VOLANTE (sem plantão)',
  '',
  '## Norte (9 bases — 2 residentes, 7 volantes)',
  '- BELÉM (BEL) — classificação MÉDIA — porte Grande — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- BOA VISTA (BVB) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- MARABÁ (MAB) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- MANAUS (MAO) — classificação MÉDIA — porte Grande — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- MACAPÁ (MCP) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- PALMAS (PMW) — classificação PEQUENA — porte Média — equipe VOLANTE (sem plantão)',
  '- PORTO VELHO (PVH) — classificação PEQUENA — porte Média — equipe VOLANTE (sem plantão)',
  '- RIO BRANCO (RBR) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- SANTARÉM (STM) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '',
  '## Sudeste (9 bases — 4 residentes, 5 volantes)',
  '- CONFINS (CNF) — classificação GRANDE — porte Grande — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- GALEÃO (GIG) — classificação SUPER GRANDE — porte Grande — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- JUIZ DE FORA (IZA) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- MONTES CLAROS (MOC) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- PAMPULHA (PLU) — classificação PEQUENA — porte Pequena — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- SANTOS DUMONT (SDU) — classificação SUPER GRANDE — porte HUB — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- UBERABA (UBA) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- UBERLÂNDIA (UDI) — classificação PEQUENA — porte Média — equipe VOLANTE (sem plantão)',
  '- VITÓRIA (VIX) — classificação GRANDE — porte Média — equipe VOLANTE (sem plantão)',
  '',
  '## Centro Oeste (8 bases — 1 residente, 7 volantes)',
  '- BRASÍLIA (BSB) — classificação HUB — porte HUB — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- BONITO (BYO) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- CUIABÁ (CGB) — classificação MÉDIA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- CAMPO GRANDE (CGR) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- CALDAS NOVAS (CLV) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- DOURADOS (DOU) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- GOIÂNIA (GYN) — classificação GRANDE — porte Média — equipe VOLANTE (sem plantão)',
  '- SINOP (OPS) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '',
  '## Sul (15 bases — 3 residentes, 12 volantes)',
  '- BLUMENAU (BNU) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- CASCAVEL (CAC) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- CURITIBA (CWB) — classificação GRANDE — porte Grande — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- CAXIAS DO SUL (CXJ) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- FLORIANÓPOLIS (FLN) — classificação GRANDE — porte Média — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- FOZ DO IGUAÇU (IGU) — classificação MÉDIA — porte Média — equipe VOLANTE (sem plantão)',
  '- JAGUARUNA (JJG) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- JOINVILLE (JOI) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- LONDRINA (LDB) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- MARINGÁ (MGF) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- NAVEGANTES (NVT) — classificação MÉDIA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- PELOTAS (PET) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '- PASSO FUNDO (PFB) — classificação PEQUENA — porte Pequena/avançada — equipe VOLANTE (sem plantão)',
  '- PORTO ALEGRE (POA) — classificação SUPER GRANDE — porte Grande — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '- CHAPECÓ (XAP) — classificação PEQUENA — porte Avançada — equipe VOLANTE (sem plantão)',
  '',
  '## Grande São Paulo (7 bases — 5 residentes, 2 volantes)',
  '- ACADEMIA (ACAD) — classificação GRANDE — porte Prédio Corporativo — equipe RESIDENTE (fixa na base) — plantão 24h x 7dias — São Paulo/SP',
  '- CGH (CGH) — classificação HUB — porte Grande — equipe RESIDENTE (fixa na base) — plantão 24h x 7dias — São Paulo/SP',
  '- CONGONHAS (CONGONHAS) — classificação GRANDE — porte Grande — equipe RESIDENTE (fixa na base) — plantão 24h x 7dias — São Paulo/SP',
  '- EZ TOWER (EZ TOWER) — classificação GRANDE — porte Prédio Corporativo — equipe RESIDENTE (fixa na base) — plantão 24h x 7dias — São Paulo/SP',
  '- GUARULHOS + Cooler + CML (GRU) — classificação SUPER HUB — porte Hub — equipe RESIDENTE (fixa na base) — plantão 24h x 7dias — Guarulhos/SP',
  '- MUSEU (MUSEU) — classificação PEQUENA — equipe VOLANTE (sem plantão) — São Paulo/SP',
  '- SÃO BERNARDO (QSB) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão) — São Bernardo do Campo/SP',
  '',
  '## São Paulo Interior (5 bases — 2 residentes, 3 volantes)',
  '- SÃO CARLOS (MRO) — classificação GRANDE — porte Grande — equipe RESIDENTE (fixa na base) — plantão 24h x 7dias',
  '- RIBEIRÃO PRETO (RAO) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- SÃO JOSÉ DOS CAMPOS (SJK) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- SÃO JOSÉ DO RIO PRETO (SJP) — classificação PEQUENA — porte Pequena — equipe VOLANTE (sem plantão)',
  '- CAMPINAS (VCP) — classificação PEQUENA — porte Média — equipe RESIDENTE (fixa na base) — plantão 8h as 17h, segunda a sexta',
  '',
  '## Observações',
  '- Tipo de equipe: RESIDENTE é a base com equipe fixa e plantão definido; VOLANTE é a base atendida por equipe deslocada, sem plantão.',
  '- GRU = "GUARULHOS + Cooler + CML", classificação SUPER HUB, equipe residente, plantão 24h x 7 dias.',
  '- As rondas do Anexo 06 se aplicam às bases com equipe fixa (residentes).',
  '- Grafia corrigida nesta relação: CASCAVEL (CAC), BLUMENAU (BNU), UBERABA (UBA), JERICOACOARA (JJD) e SÃO JOSÉ DOS CAMPOS (SJK). O contrato grafa CÁSCAVEL, BLUMENAL, UBERADA, JERICOACORA e SÃO JOSÉ DO CAMPOS.',
].join('\n')

// Prefixos dos títulos a descartar. O título novo também entra, para não
// duplicar a fonte caso a migration rode duas vezes.
const DESCARTAR = ['Anexo 05 — Relação de bases por DO/IATA', 'Bases da LATAM (Anexo 05):']

migrate(
  (app) => {
    let fontes = []
    try {
      fontes = app.findRecordsByFilter(COLECAO, "agent_id = '" + AGENTE_ID + "'", '', 0, 0)
    } catch (e) {
      fontes = []
    }

    for (let i = 0; i < fontes.length; i++) {
      const rec = fontes[i]
      if (rec.get('type') !== 'text') continue

      let titulo = ''
      try {
        const p = rec.get('payload')
        const obj = typeof p === 'string' ? JSON.parse(p) : p
        titulo = (obj && obj.title) || ''
      } catch (e) {
        titulo = ''
      }
      if (!titulo) continue

      for (let j = 0; j < DESCARTAR.length; j++) {
        if (titulo.indexOf(DESCARTAR[j]) === 0) {
          app.delete(rec)
          break
        }
      }
    }

    $ai.agents.putMemories(app, 'assistente-contratual', [
      { type: 'text', payload: { title: TITULO_LATAM, text: TEXTO_LATAM } },
    ])
  },
  (app) => {
    $ai.agents.deleteMemories(app, 'assistente-contratual', [
      { type: 'text', payload: { text: TEXTO_LATAM } },
    ])
  },
)
