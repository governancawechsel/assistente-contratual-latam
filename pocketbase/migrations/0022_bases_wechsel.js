/// <reference path="../pb_data/types.d.ts" />
/**
 * Restaura a fonte "Bases contratuais cuidadas pela Wechsel" na memória do
 * agente.
 *
 * Ela saiu junto com a lista da LATAM quando a migration 0020 redefiniu o
 * agente para trocar o prompt: no Skip Cloud, redefinir com memory omitido
 * substitui a lista pela do define.
 *
 * Conteúdo validado: 43 bases com gestor, aeroporto, cidade/UF, endereço e CEP.
 */
const TEXTO_WECHSEL = [
  'BASES CONTRATUAIS CUIDADAS PELA WECHSEL (carteira administrada).',
  'O que é esta fonte: as bases da carteira contratual sob gestão da Wechsel, com o gestor responsável. NÃO é o total de bases da LATAM — esse está na fonte "Bases da LATAM (Anexo 05)", com 73 linhas.',
  '',
  '## Quantidade',
  '- Total: 43 bases.',
  '- RESIDENTES: 11.',
  '- VOLANTE: 32.',
  '- Por gestor: Jefferson Souza 29, Felipe Chaves 14.',
  '- Por região: Nordeste 20, Sudeste 9, Norte 9, São Paulo Interior 5. A carteira não cobre Sul, Centro Oeste nem Grande São Paulo.',
  '- Por porte: HUB 2, Grande 7, Média 10, Pequena 14, Avançada 10.',
  '- Todas as 43 bases também estão no quadro do Anexo 05: a carteira é um recorte daquele universo.',
  '',
  '## Nordeste (20 bases)',
  '- AJU — ARACAJU — VOLANTE — porte Pequena — PEQUENA — gestor Jefferson Souza — AEROPORTO INTERNACIONAL DE ARACAJU – SANTA MARIA — Aracaju/SE — Av. Senador Júlio César Leite, s/n – Santa Maria — CEP 49037-580',
  '- BPS — PORTO SEGURO — VOLANTE — porte Pequena — MÉDIA — gestor Jefferson Souza — AEROPORTO INTERNACIONAL DE PORTO SEGURO — Porto Seguro/BA — Estrada do Aeroporto, s/n – Cidade Alta — CEP 45810-000',
  '- CPV — CAMPINA GRANDE — VOLANTE — porte Avançada — PEQUENA — gestor Jefferson Souza — AEROPORTO PRESIDENTE JOÃO SUASSUNA — Campina Grande/PB — Av. Uberaba, s/n – Distrito Industrial — CEP 58418-410',
  '- FEN — FERNANDO DE NORONHA — VOLANTE — porte Pequena — PEQUENA — gestor Jefferson Souza — AEROPORTO DE FERNANDO DE NORONHA – GOVERNADOR CARLOS WILSON — Fernando de Noronha/PE — Vila do DPV, s/n — CEP 53990-000',
  '- FOR — FORTALEZA — RESIDENTE — porte HUB — SUPER GRANDE — gestor Jefferson Souza — AEROPORTO INTERNACIONAL DE FORTALEZA – PINTO MARTINS — Fortaleza/CE — Av. Senador Carlos Jereissati, 3000 – Serrinha — CEP 60741-900',
  '- IMP — IMPERATRIZ — VOLANTE — porte Média — PEQUENA — gestor Jefferson Souza — AEROPORTO DE IMPERATRIZ – PREFEITO RENATO MOREIRA — Imperatriz/MA — Av. Moacyr Spósito Ribeiro, s/n — CEP 65913-415',
  '- IOS — ILHÉUS — VOLANTE — porte Pequena — PEQUENA — gestor Jefferson Souza — AEROPORTO DE ILHÉUS – JORGE AMADO — Ilhéus/BA — Rua Brigadeiro Eduardo Gomes, s/n – Pontal — CEP 45654-070',
  '- JDO — JUAZEIRO DO NORTE — VOLANTE — porte Avançada — PEQUENA — gestor Jefferson Souza — AEROPORTO ORLANDO BEZERRA DE MENEZES — Juazeiro do Norte/CE — Av. Governador Virgílio Távora, 4000 – Aeroporto — CEP 63020-735',
  '- JJD — JERICOACOARA — VOLANTE — porte Avançada — PEQUENA — gestor Jefferson Souza — AEROPORTO REGIONAL COMANDANTE ARISTON PESSOA — Cruz/CE — Acesso pela CE-085, região de Cruz — CEP 62595-000',
  '- JPA — JOÃO PESSOA — VOLANTE — porte Média — PEQUENA — gestor Jefferson Souza — AEROPORTO INTERNACIONAL DE JOÃO PESSOA – PRESIDENTE CASTRO PINTO — Bayeux/PB — Aeroporto Internacional Presidente Castro Pinto, s/n – Aeroporto — CEP 58308-901',
  '- MCZ — MACEIÓ — VOLANTE — porte Média — MÉDIA — gestor Jefferson Souza — AEROPORTO INTERNACIONAL DE MACEIÓ – ZUMBI DOS PALMARES — Rio Largo/AL — Rodovia BR-104, Km 91 – Tabuleiro do Pinto — CEP 57100-971',
  '- NAT — NATAL — VOLANTE — porte Média — MÉDIA — gestor Jefferson Souza — AEROPORTO INTERNACIONAL DE NATAL – GOVERNADOR ALUÍZIO ALVES — São Gonçalo do Amarante/RN — Av. Dr. Ruy Pereira dos Santos, 3100 – Aeroporto — CEP 59290-000',
  '- PHB — PARNAÍBA — VOLANTE — porte Avançada — PEQUENA — gestor Jefferson Souza — AEROPORTO INTERNACIONAL DE PARNAÍBA – PREFEITO DR. JOÃO SILVA FILHO — Parnaíba/PI — Rodovia BR-343, s/n – São Judas Tadeu — CEP 64206-260',
  '- PNZ — PETROLINA — VOLANTE — porte Avançada — PEQUENA — gestor Jefferson Souza — AEROPORTO SENADOR NILO COELHO — Petrolina/PE — CEP 56313-900',
  '- REC — RECIFE — RESIDENTE — porte Grande — GRANDE — gestor Jefferson Souza — AEROPORTO INTERNACIONAL DO RECIFE/GUARARAPES – GILBERTO FREYRE — Recife/PE — Praça Ministro Salgado Filho, s/n – Imbiribeira — CEP 51210-902',
  '- SLZ — SÃO LUÍS — VOLANTE — porte Média — PEQUENA — gestor Jefferson Souza — AEROPORTO INTERNACIONAL DE SÃO LUÍS – MARECHAL CUNHA MACHADO — São Luís/MA — Av. dos Libaneses, 3503 – Tirirical — CEP 65056-480',
  '- SSA — SALVADOR — RESIDENTE — porte Grande — GRANDE — gestor Jefferson Souza — AEROPORTO INTERNACIONAL DE SALVADOR – DEPUTADO LUÍS EDUARDO MAGALHÃES — Salvador/BA — Praça Gago Coutinho, s/n – São Cristóvão — CEP 41510-045',
  '- THE — TERESINA — VOLANTE — porte Pequena — PEQUENA — gestor Jefferson Souza — AEROPORTO SENADOR PETRÔNIO PORTELLA — Teresina/PI — Praça Santos Dumont, s/n — CEP 64006-012',
  '- UNA — ILHA DE COMANDATUBA — VOLANTE — porte Avançada — FRETAMENTO — gestor Jefferson Souza — AEROPORTO DE UNA-COMANDATUBA — Una/BA — Ilha de Comandatuba, Una',
  '- VDC — VITÓRIA DA CONQUISTA — VOLANTE — porte Avançada — PEQUENA — gestor Jefferson Souza — AEROPORTO GLAUBER ROCHA — Vitória da Conquista/BA — Rodovia Santos Dumont, BR-116, km 832 – Iguá — CEP 45105-000',
  '',
  '## Norte (9 bases)',
  '- BEL — BELÉM — RESIDENTE — porte Grande — MÉDIA — gestor Felipe Chaves — AEROPORTO INTERNACIONAL DE BELÉM – VAL-DE-CANS/JÚLIO CEZAR RIBEIRO — Belém/PA — Av. Júlio César, s/n – Val-de-Cans — CEP 66115-970',
  '- BVB — BOA VISTA — VOLANTE — porte Pequena — PEQUENA — gestor Felipe Chaves — AEROPORTO INTERNACIONAL DE BOA VISTA – ATLAS BRASIL CANTANHEDE — Boa Vista/RR — Praça Santos Dumont, 100 – Aeroporto — CEP 69304-650',
  '- MAB — MARABÁ — VOLANTE — porte Pequena — PEQUENA — gestor Felipe Chaves — AEROPORTO DE MARABÁ – JOÃO CORRÊA DA ROCHA — Marabá/PA — Rodovia Transamazônica, Km 1,5 – Amapá — CEP 68502-290',
  '- MAO — MANAUS — RESIDENTE — porte Grande — MÉDIA — gestor Felipe Chaves — AEROPORTO INTERNACIONAL DE MANAUS – EDUARDO GOMES — Manaus/AM — Av. Santos Dumont, 1350 – Tarumã — CEP 69041-000',
  '- MCP — MACAPÁ — VOLANTE — porte Pequena — PEQUENA — gestor Felipe Chaves — AEROPORTO INTERNACIONAL DE MACAPÁ – ALBERTO ALCOLUMBRE — Macapá/AP — Rua Hildemar Maia, s/n – Jesus de Nazaré — CEP 68908-119',
  '- PMW — PALMAS — VOLANTE — porte Média — PEQUENA — gestor Felipe Chaves — AEROPORTO DE PALMAS – BRIGADEIRO LYSIAS RODRIGUES — Palmas/TO — Av. Teotônio Segurado, s/n – Plano Diretor Expansão Sul — CEP 77001-020',
  '- PVH — PORTO VELHO — VOLANTE — porte Média — PEQUENA — gestor Felipe Chaves — AEROPORTO INTERNACIONAL DE PORTO VELHO – GOVERNADOR JORGE TEIXEIRA DE OLIVEIRA — Porto Velho/RO — Av. Governador Jorge Teixeira, s/n — CEP 78900-000',
  '- RBR — RIO BRANCO — VOLANTE — porte Pequena — PEQUENA — gestor Felipe Chaves — AEROPORTO INTERNACIONAL DE RIO BRANCO – PLÁCIDO DE CASTRO — Rio Branco/AC — Av. Plácido de Castro, s/n – Vila Aeroporto — CEP 69923-900',
  '- STM — SANTARÉM — VOLANTE — porte Pequena — PEQUENA — gestor Felipe Chaves — AEROPORTO INTERNACIONAL DE SANTARÉM – MAESTRO WILSON FONSECA — Santarém/PA — Praça Eduardo Gomes, s/n – Aeroporto — CEP 68035-000',
  '',
  '## Sudeste (9 bases)',
  '- CNF — CONFINS — RESIDENTE — porte Grande — GRANDE — gestor Jefferson Souza — AEROPORTO INTERNACIONAL DE BELO HORIZONTE – TANCREDO NEVES/CONFINS — Confins/MG — LMG-800, Km 7,9, s/n — CEP 33500-900',
  '- GIG — GALEÃO — RESIDENTE — porte Grande — SUPER GRANDE — gestor Jefferson Souza — AEROPORTO INTERNACIONAL DO RIO DE JANEIRO/GALEÃO – ANTÔNIO CARLOS JOBIM — Rio de Janeiro/RJ — Av. Vinte de Janeiro, s/n – Ilha do Governador — CEP 21941-900',
  '- IZA — JUIZ DE FORA — VOLANTE — porte Avançada — PEQUENA — gestor Jefferson Souza — AEROPORTO PRESIDENTE ITAMAR FRANCO — Goianá/MG — Rodovia MG-353, km 38, s/n — CEP 36152-000',
  '- MOC — MONTES CLAROS — VOLANTE — porte Avançada — PEQUENA — gestor Jefferson Souza — AEROPORTO DE MONTES CLAROS – MÁRIO RIBEIRO — Montes Claros/MG — Avenida Comandante João Milton Prates, 2143 – Jaraguá — CEP 39404-844',
  '- PLU — PAMPULHA — RESIDENTE — porte Pequena — PEQUENA — gestor Jefferson Souza — AEROPORTO DE BELO HORIZONTE/PAMPULHA – CARLOS DRUMMOND DE ANDRADE — Belo Horizonte/MG — Praça Bagatelle, 204 – São Luiz — CEP 31270-700',
  '- SDU — SANTOS DUMONT — RESIDENTE — porte HUB — SUPER GRANDE — gestor Jefferson Souza — AEROPORTO SANTOS DUMONT — Rio de Janeiro/RJ — Praça Senador Salgado Filho, s/n – Centro — CEP 20021-340',
  '- UBA — UBERABA — VOLANTE — porte Avançada — PEQUENA — gestor Jefferson Souza — AEROPORTO MÁRIO DE ALMEIDA FRANCO — Uberaba/MG — Avenida Nenê Sabino, nº 2706 — CEP 38055-500',
  '- UDI — UBERLÂNDIA — VOLANTE — porte Média — PEQUENA — gestor Jefferson Souza — AEROPORTO DE UBERLÂNDIA – TEN. CEL. AVIADOR CÉSAR BOMBONATO — Uberlândia/MG — Av. Sideral, 463 – Jardim Ipanema — CEP 38406-387',
  '- VIX — VITÓRIA — VOLANTE — porte Média — GRANDE — gestor Jefferson Souza — AEROPORTO DE VITÓRIA – EURICO DE AGUIAR SALLES — Vitória/ES — Av. Roza Helena Schorling Albuquerque, s/n – Aeroporto — CEP 29075-685',
  '',
  '## São Paulo Interior (5 bases)',
  '- MRO — SÃO CARLOS — RESIDENTE — porte Grande — GRANDE — gestor Felipe Chaves — AEROPORTO MÁRIO PEREIRA LOPES — São Carlos/SP — Rodovia Eng. Thales de Lorena Peixoto Júnior, km 249, distrito de Água Vermelha — CEP 13578-000',
  '- RAO — RIBEIRÃO PRETO — VOLANTE — porte Pequena — PEQUENA — gestor Felipe Chaves — AEROPORTO ESTADUAL DE RIBEIRÃO PRETO – DR. LEITE LOPES — Ribeirão Preto/SP — Av. Thomaz Alberto Whately, 5005 – Jardim Aeroporto — CEP 14078-900',
  '- SJK — SÃO JOSÉ DOS CAMPOS — VOLANTE — porte Pequena — PEQUENA — gestor Felipe Chaves — AEROPORTO INTERNACIONAL DE SÃO JOSÉ DOS CAMPOS – PROFESSOR URBANO ERNESTO STUMPF — São José dos Campos/SP — Av. Brigadeiro Faria Lima – Parque Martim Cererê — CEP 12227-000',
  '- SJP — SÃO JOSÉ DO RIO PRETO — VOLANTE — porte Pequena — PEQUENA — gestor Felipe Chaves — AEROPORTO ESTADUAL DE SÃO JOSÉ DO RIO PRETO – PROFESSOR ERIBELTO MANOEL REINO — São José do Rio Preto/SP — Av. dos Estudantes, 3505 – Vila Aeroporto — CEP 15035-010',
  '- VCP — CAMPINAS — RESIDENTE — porte Média — PEQUENA — gestor Felipe Chaves — AEROPORTO INTERNACIONAL DE VIRACOPOS – CAMPINAS — Campinas/SP — Rodovia Santos Dumont, Km 66 — Parque Universitário de Viracopos — CEP 13052-900',
  '',
  '## Observações',
  '- O porte aqui é o porte da base na visão da carteira (HUB, Grande, Média, Pequena, Avançada); a classificação é a que consta no contrato.',
  '- O regime residente/volante de cada base confere com o quadro do Anexo 05.',
  '- Petrolina (PNZ) vem sem endereço na planilha; Ilha de Comandatuba (UNA) vem sem CEP.',
  '- Grafia corrigida nesta relação: VCP (a planilha trazia CPQ), JERICOACOARA (JJD), UBERABA (UBA) e SÃO JOSÉ DOS CAMPOS (SJK).',
].join('\n')

const TITULO_WECHSEL =
  'Bases contratuais cuidadas pela Wechsel: carteira administrada, com gestor, aeroporto, endereço e CEP de cada base'

migrate(
  (app) => {
    $ai.agents.putMemories(app, 'assistente-contratual', [
      { type: 'text', payload: { title: TITULO_WECHSEL, text: TEXTO_WECHSEL } },
    ])
  },
  (app) => {
    $ai.agents.deleteMemories(app, 'assistente-contratual', [
      { type: 'text', payload: { text: TEXTO_WECHSEL } },
    ])
  },
)
