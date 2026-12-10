/// <reference path="../pb_data/types.d.ts" />
/**
 * Memória do agente assistente-contratual: relação de bases da planilha
 * "Bases Gerais e Contratuais" da gestão do contrato.
 *
 * Por que existe: o quadro do Anexo 05 no PDF (já indexado) traz porte,
 * regime, plantão e headcount, mas não traz nome do aeroporto, cidade nem
 * endereço. A planilha é a referência de QUANTIDADE e identificação das bases.
 *
 * O texto abaixo foi transcrito da planilha pela Governança de Dados e está
 * organizado por blocos curtos, uma linha por base, para que a recuperação
 * semântica encontre bases específicas.
 *
 * putMemories faz upsert por (type, payload_key): reexecutar é no-op.
 * Nenhum dado financeiro.
 */
const TITULO =
  'Anexo 05 — Bases gerais e contratuais: quantidade e relação completa de bases por região, com regime, aeroporto e cidade'

const TEXTO = [
  'ANEXO 05 — BASES GERAIS E CONTRATUAIS (planilha oficial de bases da gestão do contrato).',
  'Fonte: planilha "Bases Gerais e Contratuais" da Governança de Dados da Wechsel. É a referência de quantidade e identificação das bases e complementa o quadro do Anexo 05.',
  '',
  '## Quantidade de bases',
  '- Relação geral: 72 linhas e 71 códigos IATA distintos, porque o código CGH aparece em duas linhas: CONGONHAS (classificação GRANDE) e Complexo CGH (classificação HUB).',
  '- Bases em regime RESIDENTE: 19 linhas.',
  '- Bases em regime VOLANTE: 53 linhas.',
  '- A aba Dim_Bases (dimensão de bases) lista 43 bases com sigla, aeroporto, tipo, classificação, porte, região, cidade e UF.',
  '',
  '## Quantidade por região',
  '- Centro Oeste: 8 bases.',
  '- Grande São Paulo: 6 bases.',
  '- Nordeste: 19 bases.',
  '- Norte: 9 bases.',
  '- São Paulo Interior: 5 bases.',
  '- Sudeste: 10 bases.',
  '- Sul: 15 bases.',
  '',
  '## Bases RESIDENTES (equipe fixa) — 19 linhas',
  '- BSB — Brasília — HUB — Centro Oeste — Aeroporto Internacional de Brasília, Brasília.',
  '- ACAD — Academia — GRANDE — Grande São Paulo.',
  '- CGH — Congonhas — GRANDE — Grande São Paulo — Aeroporto de São Paulo/Congonhas, São Paulo.',
  '- CGH — Complexo CGH (Aeroporto/Teca/MW/GSE) — HUB — Grande São Paulo — Aeroporto de São Paulo/Congonhas, São Paulo.',
  '- GRU — Guarulhos + Cooler + CML — SUPER HUB — Grande São Paulo — Aeroporto Internacional de São Paulo/Guarulhos, Guarulhos.',
  '- REC — Recife — GRANDE — Nordeste — Aeroporto Internacional do Recife/Guararapes, Recife.',
  '- FOR — Fortaleza — SUPER GRANDE — Nordeste — Aeroporto Internacional de Fortaleza/Pinto Martins, Fortaleza.',
  '- SSA — Salvador — GRANDE — Nordeste — Aeroporto Internacional de Salvador, Salvador.',
  '- BEL — Belém — MÉDIA — Norte — Aeroporto Internacional de Belém/Val-de-Cans, Belém.',
  '- MAO — Manaus — MÉDIA — Norte — Aeroporto Internacional de Manaus/Eduardo Gomes, Manaus.',
  '- VCP — Campinas (Viracopos) — PEQUENA — São Paulo Interior — Aeroporto Internacional de Viracopos, Campinas.',
  '- MRO — São Carlos — GRANDE — São Paulo Interior — Aeroporto Mário Pereira Lopes, São Carlos.',
  '- PLU — Pampulha — PEQUENA — Sudeste — Aeroporto de Belo Horizonte/Pampulha, Belo Horizonte.',
  '- GIG — Galeão — SUPER GRANDE — Sudeste — Aeroporto Internacional do Rio de Janeiro/Galeão, Rio de Janeiro.',
  '- CNF — Confins — GRANDE — Sudeste — Aeroporto Internacional de Belo Horizonte/Tancredo Neves, Confins.',
  '- SDU — Santos Dumont — SUPER GRANDE — Sudeste — Aeroporto Santos Dumont, Rio de Janeiro.',
  '- CWB — Curitiba — GRANDE — Sul — Aeroporto Internacional de Curitiba/Afonso Pena, São José dos Pinhais.',
  '- POA — Porto Alegre — SUPER GRANDE — Sul — Aeroporto Internacional de Porto Alegre/Salgado Filho, Porto Alegre.',
  '- FLN — Florianópolis — GRANDE — Sul — Aeroporto Internacional de Florianópolis/Hercílio Luz, Florianópolis.',
  '',
  '## Bases VOLANTE — Centro Oeste (7)',
  '- GYN — Goiânia — GRANDE — Aeroporto de Goiânia/Santa Genoveva.',
  '- CGB — Cuiabá — MÉDIA — Aeroporto Internacional de Cuiabá/Marechal Rondon, Várzea Grande.',
  '- CGR — Campo Grande — PEQUENA — Aeroporto Internacional de Campo Grande.',
  '- OPS — Sinop — PEQUENA — Aeroporto Municipal de Sinop.',
  '- CLV — Caldas Novas — PEQUENA — Aeroporto de Caldas Novas/Nelson Ribeiro Guimarães.',
  '- BYO — Bonito — PEQUENA — Aeroporto Regional de Bonito.',
  '- DOU — Dourados — PEQUENA — Aeroporto Regional de Dourados.',
  '',
  '## Bases VOLANTE — Grande São Paulo (2)',
  '- MUSEU — Complexo CGH — PEQUENA.',
  '- QSB — São Bernardo — PEQUENA.',
  '',
  '## Bases VOLANTE — Nordeste (16)',
  '- JPA — João Pessoa — PEQUENA — Aeroporto Internacional Presidente Castro Pinto, Bayeux.',
  '- AJU — Aracaju — PEQUENA — Aeroporto Internacional de Aracaju/Santa Maria, Aracaju.',
  '- SLZ — São Luís — PEQUENA — Aeroporto Internacional de São Luís/Marechal Cunha Machado.',
  '- PNZ — Petrolina — PEQUENA — Aeroporto Senador Nilo Coelho.',
  '- IMP — Imperatriz — PEQUENA — Aeroporto de Imperatriz/Prefeito Renato Moreira.',
  '- BPS — Porto Seguro — MÉDIA — Aeroporto Internacional de Porto Seguro, Porto Seguro.',
  '- VDC — Vitória da Conquista — PEQUENA — Aeroporto Glauber Rocha.',
  '- MCZ — Maceió — MÉDIA — Aeroporto Internacional de Maceió/Zumbi dos Palmares, Rio Largo.',
  '- NAT — Natal — MÉDIA — Aeroporto Internacional de Natal/Governador Aluízio Alves, São Gonçalo do Amarante.',
  '- JDO — Juazeiro do Norte — PEQUENA — Aeroporto Orlando Bezerra de Menezes.',
  '- THE — Teresina — PEQUENA — Aeroporto Senador Petrônio Portella.',
  '- IOS — Ilhéus — PEQUENA — Aeroporto de Ilhéus/Jorge Amado.',
  '- UNA — Ilha de Comandatuba — FRETAMENTO — Aeroporto de Una-Comandatuba.',
  '- FEN — Fernando de Noronha — PEQUENA — Aeroporto de Fernando de Noronha.',
  '- PHB — Parnaíba — PEQUENA — Aeroporto Internacional de Parnaíba.',
  '- CPV — Campina Grande — PEQUENA — Aeroporto Presidente João Suassuna.',
  '',
  '## Bases VOLANTE — Norte (7)',
  '- MAB — Marabá — PEQUENA — Aeroporto de Marabá/João Corrêa da Rocha.',
  '- PMW — Palmas — PEQUENA — Aeroporto de Palmas/Brigadeiro Lysias Rodrigues.',
  '- RBR — Rio Branco — PEQUENA — Aeroporto Internacional de Rio Branco/Plácido de Castro.',
  '- MCP — Macapá — PEQUENA — Aeroporto Internacional de Macapá/Alberto Alcolumbre.',
  '- BVB — Boa Vista — PEQUENA — Aeroporto Internacional de Boa Vista/Atlas Brasil Cantanhede.',
  '- PVH — Porto Velho — PEQUENA — Aeroporto Internacional de Porto Velho/Governador Jorge Teixeira.',
  '- STM — Santarém — PEQUENA — Aeroporto Internacional de Santarém/Maestro Wilson Fonseca.',
  '',
  '## Bases VOLANTE — São Paulo Interior (3)',
  '- SJP — São José do Rio Preto — PEQUENA — Aeroporto Estadual Professor Eribelto Manoel Reino.',
  '- RAO — Ribeirão Preto — PEQUENA — Aeroporto Estadual Dr. Leite Lopes.',
  '- SJK — São José dos Campos — PEQUENA — Aeroporto Internacional Professor Urbano Ernesto Stumpf.',
  '',
  '## Bases VOLANTE — Sudeste (6)',
  '- VIX — Vitória — GRANDE — Aeroporto de Vitória/Eurico de Aguiar Salles.',
  '- MOC — Montes Claros — PEQUENA — Aeroporto de Montes Claros/Mário Ribeiro.',
  '- JJD — Jericoacoara — PEQUENA — Aeroporto Regional Comandante Ariston Pessoa, Cruz.',
  '- UDI — Uberlândia — PEQUENA — Aeroporto de Uberlândia/César Bombonato.',
  '- UBA — Uberaba — PEQUENA — Aeroporto Mário de Almeida Franco.',
  '- IZA — Juiz de Fora — PEQUENA — Aeroporto Presidente Itamar Franco, Goianá.',
  '',
  '## Bases VOLANTE — Sul (12)',
  '- PFB — Passo Fundo — PEQUENA — Aeroporto Lauro Kurtz.',
  '- CXJ — Caxias do Sul — PEQUENA — Aeroporto Regional de Caxias do Sul.',
  '- XAP — Chapecó — PEQUENA — Aeroporto de Chapecó/Serafin Enoss Bertaso.',
  '- MGF — Maringá — PEQUENA — Aeroporto Regional Sílvio Name Júnior.',
  '- JOI — Joinville — PEQUENA — Aeroporto de Joinville/Lauro Carneiro de Loyola.',
  '- IGU — Foz do Iguaçu — MÉDIA — Aeroporto Internacional de Foz do Iguaçu/Cataratas.',
  '- CAC — Cascavel — PEQUENA — Aeroporto Regional do Oeste/Coronel Adalberto Mendes da Silva.',
  '- BNU — Blumenau — PEQUENA — Aeroporto Regional de Blumenau.',
  '- JJG — Jaguaruna — PEQUENA — Aeroporto Regional Sul/Humberto Ghizzo Bortoluzzi.',
  '- LDB — Londrina — PEQUENA — Aeroporto de Londrina/Governador José Richa.',
  '- NVT — Navegantes — MÉDIA — Aeroporto Internacional de Navegantes/Ministro Victor Konder.',
  '- PET — Pelotas — PEQUENA — Aeroporto Internacional de Pelotas/João Simões Lopes Neto.',
  '',
  '## Conferência contra o quadro do Anexo 05 do contrato',
  '- O regime residente/volante de cada base coincide integralmente com o quadro do Anexo 05: nenhuma divergência de regime.',
  '- A linha "GUARULHOS + Cooler + CML" (GRU) corresponde à base de Guarulhos, com Cooler e CML no escopo.',
  '- A planilha não traz plantão nem headcount das bases residentes; esses dados estão no quadro do Anexo 05.',
  '- Atenção: na aba "Bases gerais" da planilha, as colunas Cidade e CEP de quatro linhas do Nordeste estão deslocadas entre si (AJU, MCZ, BPS e SSA). O aeroporto e o endereço de cada linha estão corretos, e a aba Dim_Bases confirma Aracaju/SE para AJU, Rio Largo/AL para MCZ e Porto Seguro/BA para BPS. Nesta relação vale a cidade correta de cada aeroporto; o CEP dessas quatro linhas deve ser conferido na planilha de origem.',
].join('\n')

migrate(
  (app) => {
    $ai.agents.putMemories(app, 'assistente-contratual', [
      { type: 'text', payload: { title: TITULO, text: TEXTO } },
    ])
  },
  (app) => {
    $ai.agents.deleteMemories(app, 'assistente-contratual', [
      { type: 'text', payload: { text: TEXTO } },
    ])
  },
)
