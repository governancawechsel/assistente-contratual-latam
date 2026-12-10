/// <reference path="../pb_data/types.d.ts" />
/**
 * Memória do agente assistente-contratual: endereços das bases, da planilha
 * "Bases Gerais e Contratuais".
 *
 * Fonte separada da relação de bases porque uma pergunta pelo endereço de UMA
 * base não recuperava esse bloco dentro do texto grande.
 *
 * putMemories faz upsert por (type, payload_key): reexecutar é no-op.
 * Nenhum dado financeiro.
 */
const TITULO =
  'Anexo 05 — Endereços das bases: endereço, aeroporto, cidade e CEP de cada base do contrato'

const TEXTO = [
  'ANEXO 05 — ENDEREÇOS DAS BASES (planilha Bases Gerais e Contratuais).',
  'Fonte: planilha da gestão do contrato. Uma linha por base, com endereço, aeroporto, cidade e CEP quando informados.',
  '',
  '## Endereços por base',
  '- GOIÂNIA (GYN) — Alameda 4, s/n, Setor Aeroporto Internacional Santa Genoveva — Aeroporto de Goiânia/Santa Genoveva — Goiânia — CEP 74672-856',
  '- CUIABÁ (CGB) — Av. João Ponce de Arruda, s/n — Aeroporto Internacional de Cuiabá/Marechal Rondon — Várzea Grande — CEP 78110-900',
  '- BRASÍLIA (BSB) — Área Especial, s/n, Lago Sul — Aeroporto Internacional de Brasília/Presidente Juscelino Kubitschek — Brasília — CEP 71608-900',
  '- CAMPO GRANDE (CGR) — Av. Duque de Caxias, s/n, Vila Serradinho — Aeroporto Internacional de Campo Grande — Campo Grande — CEP 79101-901',
  '- SINOP (OPS) — Rodovia dos Pioneiros, s/n — Aeroporto Municipal de Sinop/Presidente João Batista Figueiredo — Sinop — CEP 78556-190',
  '- CALDAS NOVAS (CLV) — Rua 2, nº 3301, Jardim Paraíso — Aeroporto de Caldas Novas/Nelson Ribeiro Guimarães — Caldas Novas — CEP 75690-000',
  '- BONITO (BYO) — MS-178, km 13, s/n, zona rural — Aeroporto Regional de Bonito — Bonito — CEP 79290-000',
  '- DOURADOS (DOU) — Rua Aeroporto Cardoso, s/n — Aeroporto Regional de Dourados/Francisco de Matos Pereira — Dourados — CEP 79804-970',
  '- CONGONHAS (CGH) — Avenida Washington Luís, s/n — Aeroporto de São Paulo/Congonhas/Deputado Freitas Nobre — São Paulo',
  '- CGH Complexo CGH (Aeroporto/Teca/MW/GSE) — Avenida Washington Luís, s/n — Aeroporto de São Paulo/Congonhas — São Paulo',
  '- GUARULHOS + Cooler + CML (GRU) — Rodovia Hélio Smidt, s/n, Cumbica — Aeroporto Internacional de São Paulo/Guarulhos/Governador André Franco Montoro — Guarulhos',
  '- RECIFE (REC) — Praça Ministro Salgado Filho, s/n, Imbiribeira — Aeroporto Internacional do Recife/Guararapes/Gilberto Freyre — Recife — CEP 51210-902',
  '- JOÃO PESSOA (JPA) — Aeroporto Internacional Presidente Castro Pinto, s/n — Aeroporto Internacional de João Pessoa/Presidente Castro Pinto — Bayeux — CEP 58308-901',
  '- ARACAJU (AJU) — Rodovia BR-104, Km 91, Tabuleiro do Pinto — Aeroporto Internacional de Aracaju/Santa Maria — Aracaju',
  '- SÃO LUÍS (SLZ) — Av. dos Libaneses, 3503, Tirirical — Aeroporto Internacional de São Luís/Marechal Cunha Machado — São Luís — CEP 65056-480',
  '- IMPERATRIZ (IMP) — Av. Moacyr Spósito Ribeiro, s/n — Aeroporto de Imperatriz/Prefeito Renato Moreira — Imperatriz — CEP 65913-415',
  '- PORTO SEGURO (BPS) — Praça Gago Coutinho, s/n, São Cristóvão — Aeroporto Internacional de Porto Seguro — Porto Seguro',
  '- FORTALEZA (FOR) — Av. Senador Carlos Jereissati, 3000, Serrinha — Aeroporto Internacional de Fortaleza/Pinto Martins — Fortaleza — CEP 60741-900',
  '- MACEIÓ (MCZ) — Estrada do Aeroporto, s/n, Cidade Alta — Aeroporto Internacional de Maceió/Zumbi dos Palmares — Rio Largo',
  '- NATAL (NAT) — Av. Dr. Ruy Pereira dos Santos, 3100 — Aeroporto Internacional de Natal/Governador Aluízio Alves — São Gonçalo do Amarante — CEP 59290-000',
  '- TERESINA (THE) — Praça Santos Dumont, s/n — Aeroporto Senador Petrônio Portella — Teresina — CEP 64006-012',
  '- ILHÉUS (IOS) — Rua Brigadeiro Eduardo Gomes, s/n, Pontal — Aeroporto de Ilhéus/Jorge Amado — Ilhéus — CEP 45654-070',
  '- SALVADOR (SSA) — Av. Senador Júlio César Leite, s/n, Santa Maria — Aeroporto Internacional de Salvador/Deputado Luís Eduardo Magalhães — Salvador',
  '- ILHA DE COMANDATUBA (UNA) — Ilha de Comandatuba, Una — Aeroporto de Una-Comandatuba — Una',
  '- MARABÁ (MAB) — Rodovia Transamazônica, Km 1,5, Amapá — Aeroporto de Marabá/João Corrêa da Rocha — Marabá — CEP 68502-290',
  '- PALMAS (PMW) — Av. Teotônio Segurado, s/n, Plano Diretor Expansão Sul — Aeroporto de Palmas/Brigadeiro Lysias Rodrigues — Palmas — CEP 77001-020',
  '- RIO BRANCO (RBR) — Av. Plácido de Castro, s/n, Vila Aeroporto — Aeroporto Internacional de Rio Branco/Plácido de Castro — Rio Branco — CEP 69923-900',
  '- MACAPÁ (MCP) — Rua Hildemar Maia, s/n, Jesus de Nazaré — Aeroporto Internacional de Macapá/Alberto Alcolumbre — Macapá — CEP 68908-119',
  '- BELÉM (BEL) — Av. Júlio César, s/n, Val-de-Cans — Aeroporto Internacional de Belém/Val-de-Cans — Belém — CEP 66115-970',
  '- MANAUS (MAO) — Av. Santos Dumont, 1350, Tarumã — Aeroporto Internacional de Manaus/Eduardo Gomes — Manaus — CEP 69041-000',
  '- BOA VISTA (BVB) — Praça Santos Dumont, 100 — Aeroporto Internacional de Boa Vista/Atlas Brasil Cantanhede — Boa Vista — CEP 69304-650',
  '- PORTO VELHO (PVH) — Av. Governador Jorge Teixeira, s/n — Aeroporto Internacional de Porto Velho/Governador Jorge Teixeira de Oliveira — Porto Velho — CEP 78900-000',
  '- SANTARÉM (STM) — Praça Eduardo Gomes, s/n — Aeroporto Internacional de Santarém/Maestro Wilson Fonseca — Santarém — CEP 68035-000',
  '- CAMPINAS (VCP) — Rodovia Santos Dumont, Km 66, Parque Universitário de Viracopos — Aeroporto Internacional de Viracopos/Campinas — Campinas — CEP 13052-900',
  '- SÃO CARLOS (MRO) — Rodovia Eng. Thales de Lorena Peixoto Júnior, km 249, distrito de Água Vermelha — Aeroporto Mário Pereira Lopes — São Carlos — CEP 13578-000',
  '- SÃO JOSÉ DO RIO PRETO (SJP) — Av. dos Estudantes, 3505, Vila Aeroporto — Aeroporto Estadual Professor Eribelto Manoel Reino — São José do Rio Preto — CEP 15035-010',
  '- RIBEIRÃO PRETO (RAO) — Av. Thomaz Alberto Whately, 5005, Jardim Aeroporto — Aeroporto Estadual Dr. Leite Lopes — Ribeirão Preto — CEP 14078-900',
  '- SÃO JOSÉ DO CAMPOS (SJK) — Av. Brigadeiro Faria Lima, Parque Martim Cererê — Aeroporto Internacional Professor Urbano Ernesto Stumpf — São José dos Campos — CEP 12227-000',
  '- PAMPULHA (PLU) — Praça Bagatelle, 204, São Luiz — Aeroporto de Belo Horizonte/Pampulha/Carlos Drummond de Andrade — Belo Horizonte — CEP 31270-700',
  '- VITÓRIA (VIX) — Av. Roza Helena Schorling Albuquerque, s/n — Aeroporto de Vitória/Eurico de Aguiar Salles — Vitória — CEP 29075-685',
  '- GALEÃO (GIG) — Av. Vinte de Janeiro, s/n, Ilha do Governador — Aeroporto Internacional do Rio de Janeiro/Galeão/Antônio Carlos Jobim — Rio de Janeiro — CEP 21941-900',
  '- CONFINS (CNF) — LMG-800, Km 7,9, s/n — Aeroporto Internacional de Belo Horizonte/Tancredo Neves — Confins — CEP 33500-900',
  '- MONTES CLAROS (MOC) — Avenida Comandante João Milton Prates, 2143, Jaraguá — Aeroporto de Montes Claros/Mário Ribeiro — Montes Claros — CEP 39404-844',
  '- SANTOS DUMONT (SDU) — Praça Senador Salgado Filho, s/n, Centro — Aeroporto Santos Dumont — Rio de Janeiro — CEP 20021-340',
  '- JERICOACORA (JJD) — Acesso pela CE-085, região de Cruz — Aeroporto Regional Comandante Ariston Pessoa — Cruz — CEP 62595-000',
  '- UBERLÂNDIA (UDI) — Av. Sideral, 463, Jardim Ipanema — Aeroporto de Uberlândia/César Bombonato — Uberlândia — CEP 38406-387',
  '- UBERADA (UBA) — Avenida Nenê Sabino, nº 2706 — Aeroporto Mário de Almeida Franco — Uberaba — CEP 38055-500',
  '- JUIZ DE FORA (IZA) — Rodovia MG-353, km 38, s/n — Aeroporto Presidente Itamar Franco — Goianá — CEP 36152-000',
  '- PASSO FUNDO (PFB) — RS-153, km 3, São José — Aeroporto Lauro Kurtz — Passo Fundo — CEP 99050-000',
  '- CAXIAS DO SUL (CXJ) — Av. Salgado Filho, 3451, Salgado Filho — Aeroporto Regional de Caxias do Sul/Hugo Cantergiani — Caxias do Sul — CEP 95098-420',
  '- CHAPECÓ (XAP) — Acesso Florenal Ribeiro, nº 4535, Quedas do Palmital — Aeroporto de Chapecó/Serafin Enoss Bertaso — Chapecó',
  '- CURITIBA (CWB) — Av. Rocha Pombo, s/n, Águas Belas — Aeroporto Internacional de Curitiba/Afonso Pena — São José dos Pinhais — CEP 83010-900',
  '- PORTO ALEGRE (POA) — Av. Severo Dullius, 90010, Anchieta — Aeroporto Internacional de Porto Alegre/Salgado Filho — Porto Alegre — CEP 90200-310',
  '- MARINGÁ (MGF) — Avenida Doutor Vladimir Babkov, s/n — Aeroporto Regional Sílvio Name Júnior — Maringá — CEP 87065-005',
  '- JOINVILLE (JOI) — Av. Santos Dumont, 9000, Aventureiro — Aeroporto de Joinville/Lauro Carneiro de Loyola — Joinville — CEP 89226-435',
  '- FOZ DO IGUAÇU (IGU) — Rodovia BR-469, s/n, Km 16,5 — Aeroporto Internacional de Foz do Iguaçu/Cataratas — Foz do Iguaçu — CEP 85863-900',
  '- CÁSCAVEL (CAC) — Rua Itelo Webber, s/n, Bairro Santos Dumont — Aeroporto Regional do Oeste/Coronel Adalberto Mendes da Silva — Cascavel — CEP 85804-810',
  '- FLORIANÓPOLIS (FLN) — Av. Deputado Diomício Freitas, 3393, Carianos — Aeroporto Internacional de Florianópolis/Hercílio Luz — Florianópolis — CEP 88047-900',
  '- BLUMENAL (BNU) — Rua Doutor Pedro Zimmermann, 4505, Itoupava Central — Aeroporto Regional de Blumenau — Blumenau — CEP 89069-001',
  '- JAGUARUNA (JJG) — Rodovia de acesso ao aeroporto — Aeroporto Regional Sul/Humberto Ghizzo Bortoluzzi — Jaguaruna',
  '- LONDRINA (LDB) — Rua Ten. João Maurício Medeiros, 300, Novo Aeroporto — Aeroporto de Londrina/Governador José Richa — Londrina — CEP 86039-100',
  '- NAVEGANTES (NVT) — Rua Osmar Gaya, 1297, Meia Praia — Aeroporto Internacional de Navegantes/Ministro Victor Konder — Navegantes — CEP 88372-900',
  '- PELOTAS (PET) — Av. Zeferino Costa, s/n, Três Vendas — Aeroporto Internacional de Pelotas/João Simões Lopes Neto — Pelotas — CEP 96070-480',
  '',
  '## Observações',
  '- Nove bases vêm sem endereço na planilha, com o campo em branco na origem: ACADEMIA (ACAD), MUSEU (Complexo CGH), SÃO BERNARDO (QSB), PETROLINA (PNZ), VITÓRIA DA CONQUISTA (VDC), JUAZEIRO DO NORTE (JDO), FERNANDO DE NORONHA (FEN), PARNAÍBA (PHB) e CAMPINA GRANDE (CPV).',
  '- AJU, MCZ, BPS e SSA: o endereço e o aeroporto estão corretos, mas a coluna CEP da planilha está deslocada entre essas linhas; por isso o CEP dessas quatro bases não é informado aqui.',
  '- A planilha nomeia o aeroporto de Caxias do Sul (CXJ) como Aeroporto Internacional de Porto Alegre/Salgado Filho. O endereço (Av. Salgado Filho, 3451) e o CEP são de Caxias do Sul, e o aeroporto da base é o Regional de Caxias do Sul/Hugo Cantergiani. Nesta relação vale Caxias do Sul.',
  '- GRU é a base de Guarulhos, com Cooler e CML no escopo: Rodovia Hélio Smidt, s/n, Cumbica.',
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
