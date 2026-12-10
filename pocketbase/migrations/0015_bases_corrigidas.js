/// <reference path="../pb_data/types.d.ts" />
/**
 * Bases do contrato — versão corrigida da planilha "Bases Gerais e Contratuais".
 *
 * Correções refletidas: AJU, MCZ, BPS e SSA tinham endereço, cidade e CEP
 * rotacionados entre si; o aeroporto de CXJ estava nomeado como Porto Alegre/
 * Salgado Filho; CEPs e endereços faltantes foram preenchidos; e Jericoacoara
 * passou para o bloco Nordeste. Os endereços foram conferidos contra as fontes
 * oficiais dos aeroportos.
 *
 * As duas fontes de texto antigas foram removidas pela migration 0014. Esta
 * grava uma fonte única, base a base, com regime, aeroporto, cidade/UF,
 * endereço, CEP e gestor.
 *
 * Nenhum dado financeiro.
 */
const TITULO =
  'Anexo 05 — Bases gerais e contratuais: relação completa e corrigida, com regime, aeroporto, cidade, endereço, CEP e gestor de cada base'

const TEXTO = [
  'ANEXO 05 — BASES GERAIS E CONTRATUAIS. Relação completa de bases do contrato Wechsel × LATAM.',
  'Fonte: planilha "Bases Gerais e Contratuais" da gestão do contrato, versão corrigida. É a referência de quantidade e identificação das bases e complementa o quadro do Anexo 05.',
  '',
  '## Quantidade de bases',
  '- Total: 72 linhas e 71 códigos IATA distintos, porque o código CGH aparece em duas linhas (CONGONHAS e Complexo CGH).',
  '- Bases RESIDENTES (equipe fixa): 19.',
  '- Bases VOLANTE: 53.',
  '- As rondas do Anexo 06 se aplicam apenas às bases com equipe fixa, ou seja, às residentes.',
  '',
  '## Quantidade por região',
  '- Centro Oeste: 8 bases (1 residente, 7 volantes).',
  '- Grande São Paulo: 6 bases (4 residentes, 2 volantes).',
  '- Nordeste: 20 bases (3 residentes, 17 volantes).',
  '- Norte: 9 bases (2 residentes, 7 volantes).',
  '- São Paulo Interior: 5 bases (2 residentes, 3 volantes).',
  '- Sudeste: 9 bases (4 residentes, 5 volantes).',
  '- Sul: 15 bases (3 residentes, 12 volantes).',
  '',
  '## Bases RESIDENTES (19)',
  '- BRASÍLIA (BSB) — classificação HUB — RESIDENTE — Centro Oeste — Aeroporto Internacional de Brasília – Presidente Juscelino Kubitschek — Brasília — Área Especial, s/n – Lago Sul — CEP 71608-900',
  '- ACADEMIA (ACAD) — classificação GRANDE — RESIDENTE — Grande São Paulo — sem endereço na planilha',
  '- CONGONHAS (CGH) — classificação GRANDE — RESIDENTE — Grande São Paulo — Aeroporto de São Paulo/Congonhas – Deputado Freitas Nobre — São Paulo — Avenida Washington Luís, s/n — CEP 04626-911',
  '- CGH COMPLEXO CGH (Aeroporto/Teca/MW/GSE) (CGH) — classificação HUB — RESIDENTE — Grande São Paulo — Aeroporto de São Paulo/Congonhas – Deputado Freitas Nobre — São Paulo — Avenida Washington Luís, s/n — CEP 04626-911',
  '- GUARULHOS + Cooler + CML (GRU) — classificação SUPER HUB — RESIDENTE — Grande São Paulo — Aeroporto Internacional de São Paulo/Guarulhos – Governador André Franco Montoro — Guarulhos — Rodovia Hélio Smidt, s/n, Cumbica — CEP 07190-100',
  '- RECIFE (REC) — classificação GRANDE — RESIDENTE — Nordeste — Aeroporto Internacional do Recife/Guararapes – Gilberto Freyre — Recife/PE — Praça Ministro Salgado Filho, s/n – Imbiribeira — CEP 51210-902 — gestor Jefferson Souza',
  '- FORTALEZA (FOR) — classificação SUPER GRANDE — RESIDENTE — Nordeste — Aeroporto Internacional de Fortaleza – Pinto Martins — Fortaleza/CE — Av. Senador Carlos Jereissati, 3000 – Serrinha — CEP 60741-900 — gestor Jefferson Souza',
  '- SALVADOR (SSA) — classificação GRANDE — RESIDENTE — Nordeste — Aeroporto Internacional de Salvador – Deputado Luís Eduardo Magalhães — Salvador/BA — Praça Gago Coutinho, s/n – São Cristóvão — CEP 41510-045 — gestor Jefferson Souza',
  '- BELÉM (BEL) — classificação MÉDIA — RESIDENTE — Norte — Aeroporto Internacional de Belém – Val-de-Cans/Júlio Cezar Ribeiro — Belém/PA — Av. Júlio César, s/n – Val-de-Cans — CEP 66115-970 — gestor Felipe Chaves',
  '- MANAUS (MAO) — classificação MÉDIA — RESIDENTE — Norte — Aeroporto Internacional de Manaus – Eduardo Gomes — Manaus/AM — Av. Santos Dumont, 1350 – Tarumã — CEP 69041-000 — gestor Felipe Chaves',
  '- CAMPINAS (VCP) — classificação PEQUENA — RESIDENTE — São Paulo Interior — Aeroporto Internacional de Viracopos – Campinas — Campinas/SP — Rodovia Santos Dumont, Km 66 – Parque Universitário de Viracopos — CEP 13052-900 — gestor Felipe Chaves',
  '- SÃO CARLOS (MRO) — classificação GRANDE — RESIDENTE — São Paulo Interior — Aeroporto Mário Pereira Lopes — São Carlos/SP — Rodovia Eng. Thales de Lorena Peixoto Júnior, km 249, distrito de Água Vermelha — CEP 13578-000 — gestor Felipe Chaves',
  '- PAMPULHA (PLU) — classificação PEQUENA — RESIDENTE — Sudeste — Aeroporto de Belo Horizonte/Pampulha – Carlos Drummond de Andrade — Belo Horizonte/MG — Praça Bagatelle, 204 – São Luiz — CEP 31270-700 — gestor Jefferson Souza',
  '- GALEÃO (GIG) — classificação SUPER GRANDE — RESIDENTE — Sudeste — Aeroporto Internacional do Rio de Janeiro/Galeão – Antônio Carlos Jobim — Rio de Janeiro/RJ — Av. Vinte de Janeiro, s/n – Ilha do Governador — CEP 21941-900 — gestor Jefferson Souza',
  '- CONFINS (CNF) — classificação GRANDE — RESIDENTE — Sudeste — Aeroporto Internacional de Belo Horizonte – Tancredo Neves/Confins — Confins/MG — LMG-800, Km 7,9, s/n — CEP 33500-900 — gestor Jefferson Souza',
  '- SANTOS DUMONT (SDU) — classificação SUPER GRANDE — RESIDENTE — Sudeste — Aeroporto Santos Dumont — Rio de Janeiro/RJ — Praça Senador Salgado Filho, s/n – Centro — CEP 20021-340 — gestor Jefferson Souza',
  '- CURITIBA (CWB) — classificação GRANDE — RESIDENTE — Sul — Aeroporto Internacional de Curitiba – Afonso Pena — São José dos Pinhais — Av. Rocha Pombo, s/n – Águas Belas — CEP 83010-900',
  '- PORTO ALEGRE (POA) — classificação SUPER GRANDE — RESIDENTE — Sul — Aeroporto Internacional de Porto Alegre – Salgado Filho — Porto Alegre — Av. Severo Dullius, 90010 – Anchieta — CEP 90200-310',
  '- FLORIANÓPOLIS (FLN) — classificação GRANDE — RESIDENTE — Sul — Aeroporto Internacional de Florianópolis – Hercílio Luz — Florianópolis — Av. Deputado Diomício Freitas, 3393 – Carianos — CEP 88047-900',
  '',
  '## Bases VOLANTE — Centro Oeste (7)',
  '- GOIÂNIA (GYN) — classificação GRANDE — VOLANTE — Centro Oeste — Aeroporto de Goiânia – Santa Genoveva — Goiânia — Alameda 4, s/n – Setor Aeroporto Internacional Santa Genoveva — CEP 74672-856',
  '- CUIABÁ (CGB) — classificação MÉDIA — VOLANTE — Centro Oeste — Aeroporto Internacional de Cuiabá – Marechal Rondon — Várzea Grande — Av. João Ponce de Arruda, s/n – Aeroporto — CEP 78110-900',
  '- CAMPO GRANDE (CGR) — classificação PEQUENA — VOLANTE — Centro Oeste — Aeroporto Internacional de Campo Grande — Campo Grande — Av. Duque de Caxias, s/n – Vila Serradinho — CEP 79101-901',
  '- SINOP (OPS) — classificação PEQUENA — VOLANTE — Centro Oeste — Aeroporto Municipal de Sinop – Presidente João Batista Figueiredo — Sinop — Rodovia dos Pioneiros, s/n — CEP 78556-190',
  '- CALDAS NOVAS (CLV) — classificação PEQUENA — VOLANTE — Centro Oeste — Aeroporto de Caldas Novas – Nelson Ribeiro Guimarães — Caldas Novas — Rua 2, nº 3301 – Jardim Paraíso — CEP 75690-000',
  '- BONITO (BYO) — classificação PEQUENA — VOLANTE — Centro Oeste — Aeroporto Regional de Bonito — Bonito — MS-178, km 13, s/n, zona rural — CEP 79290-000',
  '- DOURADOS (DOU) — classificação PEQUENA — VOLANTE — Centro Oeste — Aeroporto Regional de Dourados – Francisco de Matos Pereira — Dourados — Rua Aeroporto Cardoso, s/n — CEP 79804-970',
  '',
  '## Bases VOLANTE — Grande São Paulo (2)',
  '- MUSEU (Complexo CGH) — classificação PEQUENA — VOLANTE — Grande São Paulo — sem endereço na planilha',
  '- SÃO BERNARDO (QSB) — classificação PEQUENA — VOLANTE — Grande São Paulo — sem endereço na planilha',
  '',
  '## Bases VOLANTE — Nordeste (17)',
  '- JOÃO PESSOA (JPA) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto Internacional de João Pessoa – Presidente Castro Pinto — Bayeux/PB — Aeroporto Internacional Presidente Castro Pinto, s/n – Aeroporto — CEP 58308-901 — gestor Jefferson Souza',
  '- ARACAJU (AJU) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto Internacional de Aracaju – Santa Maria — Aracaju/SE — Av. Senador Júlio César Leite, s/n – Santa Maria — CEP 49037-580 — gestor Jefferson Souza',
  '- SÃO LUÍS (SLZ) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto Internacional de São Luís – Marechal Cunha Machado — São Luís/MA — Av. dos Libaneses, 3503 – Tirirical — CEP 65056-480 — gestor Jefferson Souza',
  '- PETROLINA (PNZ) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto Senador Nilo Coelho — Petrolina/PE — sem endereço na planilha — CEP 56313-900 — gestor Jefferson Souza',
  '- IMPERATRIZ (IMP) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto de Imperatriz – Prefeito Renato Moreira — Imperatriz/MA — Av. Moacyr Spósito Ribeiro, s/n — CEP 65913-415 — gestor Jefferson Souza',
  '- PORTO SEGURO (BPS) — classificação MÉDIA — VOLANTE — Nordeste — Aeroporto Internacional de Porto Seguro — Porto Seguro/BA — Estrada do Aeroporto, s/n – Cidade Alta — CEP 45810-000 — gestor Jefferson Souza',
  '- VITÓRIA DA CONQUISTA (VDC) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto Glauber Rocha — Vitória da Conquista/BA — Rodovia Santos Dumont, BR-116, km 832 – Iguá — CEP 45105-000 — gestor Jefferson Souza',
  '- MACEIÓ (MCZ) — classificação MÉDIA — VOLANTE — Nordeste — Aeroporto Internacional de Maceió – Zumbi dos Palmares — Rio Largo/AL — Rodovia BR-104, Km 91 – Tabuleiro do Pinto — CEP 57100-971 — gestor Jefferson Souza',
  '- NATAL (NAT) — classificação MÉDIA — VOLANTE — Nordeste — Aeroporto Internacional de Natal – Governador Aluízio Alves — São Gonçalo do Amarante/RN — Av. Dr. Ruy Pereira dos Santos, 3100 – Aeroporto — CEP 59290-000 — gestor Jefferson Souza',
  '- JUAZEIRO DO NORTE (JDO) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto Orlando Bezerra de Menezes — Juazeiro do Norte/CE — Av. Governador Virgílio Távora, 4000 – Aeroporto — CEP 63020-735 — gestor Jefferson Souza',
  '- TERESINA (THE) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto Senador Petrônio Portella — Teresina/PI — Praça Santos Dumont, s/n — CEP 64006-012 — gestor Jefferson Souza',
  '- ILHÉUS (IOS) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto de Ilhéus – Jorge Amado — Ilhéus/BA — Rua Brigadeiro Eduardo Gomes, s/n – Pontal — CEP 45654-070 — gestor Jefferson Souza',
  '- ILHA DE COMANDATUBA (UNA) — classificação FRETAMENTO — VOLANTE — Nordeste — Aeroporto de Una-Comandatuba — Una/BA — Ilha de Comandatuba, Una — gestor Jefferson Souza',
  '- FERNANDO DE NORONHA (FEN) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto de Fernando de Noronha – Governador Carlos Wilson — Fernando de Noronha/PE — Vila do DPV, s/n — CEP 53990-000 — gestor Jefferson Souza',
  '- PARNAÍBA (PHB) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto Internacional de Parnaíba – Prefeito Dr. João Silva Filho — Parnaíba/PI — Rodovia BR-343, s/n – São Judas Tadeu — CEP 64206-260 — gestor Jefferson Souza',
  '- CAMPINA GRANDE (CPV) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto Presidente João Suassuna — Campina Grande/PB — Av. Uberaba, s/n – Distrito Industrial — CEP 58418-410 — gestor Jefferson Souza',
  '- JERICOACOARA (JJD) — classificação PEQUENA — VOLANTE — Nordeste — Aeroporto Regional Comandante Ariston Pessoa — Cruz/CE — Acesso pela CE-085, região de Cruz — CEP 62595-000 — gestor Jefferson Souza',
  '',
  '## Bases VOLANTE — Norte (7)',
  '- MARABÁ (MAB) — classificação PEQUENA — VOLANTE — Norte — Aeroporto de Marabá – João Corrêa da Rocha — Marabá/PA — Rodovia Transamazônica, Km 1,5 – Amapá — CEP 68502-290 — gestor Felipe Chaves',
  '- PALMAS (PMW) — classificação PEQUENA — VOLANTE — Norte — Aeroporto de Palmas – Brigadeiro Lysias Rodrigues — Palmas/TO — Av. Teotônio Segurado, s/n – Plano Diretor Expansão Sul — CEP 77001-020 — gestor Felipe Chaves',
  '- RIO BRANCO (RBR) — classificação PEQUENA — VOLANTE — Norte — Aeroporto Internacional de Rio Branco – Plácido de Castro — Rio Branco/AC — Av. Plácido de Castro, s/n – Vila Aeroporto — CEP 69923-900 — gestor Felipe Chaves',
  '- MACAPÁ (MCP) — classificação PEQUENA — VOLANTE — Norte — Aeroporto Internacional de Macapá – Alberto Alcolumbre — Macapá/AP — Rua Hildemar Maia, s/n – Jesus de Nazaré — CEP 68908-119 — gestor Felipe Chaves',
  '- BOA VISTA (BVB) — classificação PEQUENA — VOLANTE — Norte — Aeroporto Internacional de Boa Vista – Atlas Brasil Cantanhede — Boa Vista/RR — Praça Santos Dumont, 100 – Aeroporto — CEP 69304-650 — gestor Felipe Chaves',
  '- PORTO VELHO (PVH) — classificação PEQUENA — VOLANTE — Norte — Aeroporto Internacional de Porto Velho – Governador Jorge Teixeira de Oliveira — Porto Velho/RO — Av. Governador Jorge Teixeira, s/n — CEP 78900-000 — gestor Felipe Chaves',
  '- SANTARÉM (STM) — classificação PEQUENA — VOLANTE — Norte — Aeroporto Internacional de Santarém – Maestro Wilson Fonseca — Santarém/PA — Praça Eduardo Gomes, s/n – Aeroporto — CEP 68035-000 — gestor Felipe Chaves',
  '',
  '## Bases VOLANTE — São Paulo Interior (3)',
  '- SÃO JOSÉ DO RIO PRETO (SJP) — classificação PEQUENA — VOLANTE — São Paulo Interior — Aeroporto Estadual de São José do Rio Preto – Professor Eribelto Manoel Reino — São José do Rio Preto/SP — Av. dos Estudantes, 3505 – Vila Aeroporto — CEP 15035-010 — gestor Felipe Chaves',
  '- RIBEIRÃO PRETO (RAO) — classificação PEQUENA — VOLANTE — São Paulo Interior — Aeroporto Estadual de Ribeirão Preto – Dr. Leite Lopes — Ribeirão Preto/SP — Av. Thomaz Alberto Whately, 5005 – Jardim Aeroporto — CEP 14078-900 — gestor Felipe Chaves',
  '- SÃO JOSÉ DOS CAMPOS (SJK) — classificação PEQUENA — VOLANTE — São Paulo Interior — Aeroporto Internacional de São José dos Campos – Professor Urbano Ernesto Stumpf — São José dos Campos/SP — Av. Brigadeiro Faria Lima – Parque Martim Cererê — CEP 12227-000 — gestor Felipe Chaves',
  '',
  '## Bases VOLANTE — Sudeste (5)',
  '- VITÓRIA (VIX) — classificação GRANDE — VOLANTE — Sudeste — Aeroporto de Vitória – Eurico de Aguiar Salles — Vitória/ES — Av. Roza Helena Schorling Albuquerque, s/n – Aeroporto — CEP 29075-685 — gestor Jefferson Souza',
  '- MONTES CLAROS (MOC) — classificação PEQUENA — VOLANTE — Sudeste — Aeroporto de Montes Claros – Mário Ribeiro — Montes Claros/MG — Avenida Comandante João Milton Prates, 2143 – Jaraguá — CEP 39404-844 — gestor Jefferson Souza',
  '- UBERLÂNDIA (UDI) — classificação PEQUENA — VOLANTE — Sudeste — Aeroporto de Uberlândia – Ten. Cel. Aviador César Bombonato — Uberlândia/MG — Av. Sideral, 463 – Jardim Ipanema — CEP 38406-387 — gestor Jefferson Souza',
  '- UBERABA (UBA) — classificação PEQUENA — VOLANTE — Sudeste — Aeroporto Mário de Almeida Franco — Uberaba/MG — Avenida Nenê Sabino, nº 2706 — CEP 38055-500 — gestor Jefferson Souza',
  '- JUIZ DE FORA (IZA) — classificação PEQUENA — VOLANTE — Sudeste — Aeroporto Presidente Itamar Franco — Goianá/MG — Rodovia MG-353, km 38, s/n — CEP 36152-000 — gestor Jefferson Souza',
  '',
  '## Bases VOLANTE — Sul (12)',
  '- PASSO FUNDO (PFB) — classificação PEQUENA — VOLANTE — Sul — Aeroporto Lauro Kurtz — Passo Fundo — RS-153, km 3, São José — CEP 99050-000',
  '- CAXIAS DO SUL (CXJ) — classificação PEQUENA — VOLANTE — Sul — Aeroporto Regional de Caxias do Sul – Hugo Cantergiani — Caxias do Sul — Av. Salgado Filho, 3451 – Salgado Filho — CEP 95098-420',
  '- CHAPECÓ (XAP) — classificação PEQUENA — VOLANTE — Sul — Aeroporto de Chapecó – Serafin Enoss Bertaso — Chapecó — Acesso Florenal Ribeiro, nº 4535, Quedas do Palmital — CEP 89815-900',
  '- MARINGÁ (MGF) — classificação PEQUENA — VOLANTE — Sul — Aeroporto Regional de Maringá – Sílvio Name Júnior — Maringá — Avenida Doutor Vladimir Babkov, s/n — CEP 87065-665',
  '- JOINVILLE (JOI) — classificação PEQUENA — VOLANTE — Sul — Aeroporto de Joinville – Lauro Carneiro de Loyola — Joinville — Av. Santos Dumont, 9000 – Aventureiro — CEP 89226-435',
  '- FOZ DO IGUAÇU (IGU) — classificação MÉDIA — VOLANTE — Sul — Aeroporto Internacional de Foz do Iguaçu – Cataratas — Foz do Iguaçu — Rodovia BR-469, s/n – Km 16,5 — CEP 85863-900',
  '- CASCAVEL (CAC) — classificação PEQUENA — VOLANTE — Sul — Aeroporto Regional do Oeste – Coronel Adalberto Mendes da Silva — Cascavel — Rua Itelo Webber, s/n – Bairro Santos Dumont — CEP 85804-810',
  '- BLUMENAU (BNU) — classificação PEQUENA — VOLANTE — Sul — Aeroporto Regional de Blumenau — Blumenau — Rua Doutor Pedro Zimmermann, 4505 – Itoupava Central — CEP 89069-001',
  '- JAGUARUNA (JJG) — classificação PEQUENA — VOLANTE — Sul — Aeroporto Regional Sul – Humberto Ghizzo Bortoluzzi — Jaguaruna — Rodovia Lussa Librelato, s/n — CEP 88715-000',
  '- LONDRINA (LDB) — classificação PEQUENA — VOLANTE — Sul — Aeroporto de Londrina – Governador José Richa — Londrina — Rua Ten. João Maurício Medeiros, 300 – Novo Aeroporto — CEP 86039-100',
  '- NAVEGANTES (NVT) — classificação MÉDIA — VOLANTE — Sul — Aeroporto Internacional de Navegantes – Ministro Victor Konder — Navegantes — Rua Osmar Gaya, 1297 – Meia Praia — CEP 88372-900',
  '- PELOTAS (PET) — classificação PEQUENA — VOLANTE — Sul — Aeroporto Internacional de Pelotas – João Simões Lopes Neto — Pelotas — Av. Zeferino Costa, S/N, Três Vendas — CEP 96070-480',
  '',
  '## Observações',
  '- Sem endereço na planilha, com o campo em branco na origem: ACADEMIA (ACAD), MUSEU (Complexo CGH), SÃO BERNARDO (QSB) e PETROLINA (PNZ).',
  '- Sem CEP na planilha: ACADEMIA (ACAD), MUSEU (Complexo CGH), SÃO BERNARDO (QSB) e ILHA DE COMANDATUBA (UNA).',
  '- GRU corresponde a "GUARULHOS + Cooler + CML", com Cooler e CML no escopo: Rodovia Hélio Smidt, s/n, Cumbica, Aeroporto Internacional de São Paulo/Guarulhos.',
  '- O regime residente/volante de cada base confere com o quadro do Anexo 05 do contrato. Plantão e headcount não estão nesta planilha: constam do quadro do Anexo 05.',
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
