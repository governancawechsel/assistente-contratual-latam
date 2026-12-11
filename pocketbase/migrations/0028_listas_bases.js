/**
 * 0028 — Listas de bases em coleção (texto integral).
 *
 * Por que existe: os PDFs de bases são tabelas largas. O PDF parte a tabela em
 * blocos de colunas e o índice de memória do agente embaralha as linhas — o
 * resultado era fragmento errado, ou "não tenho esse dado". Aqui as duas listas
 * ficam como texto integral, uma por registro, e o hook do chat injeta a lista
 * inteira na pergunta quando o assunto é base. Não depende do índice acertar.
 *
 * Uma coleção só, dois registros: contratual (43 bases, com gestor, endereço e
 * CEP) e geral (72 bases, a malha da LATAM no Brasil).
 */
migrate(
  (app) => {
    const col = new Collection({
      name: 'bases_texto',
      type: 'base',
      listRule: '',
      viewRule: '',
      createRule: null,
      updateRule: null,
      deleteRule: null,
    })
    col.fields.add(new TextField({ name: 'tipo', required: true, max: 20 }))
    col.fields.add(new TextField({ name: 'titulo', required: true, max: 120 }))
    col.fields.add(new TextField({ name: 'conteudo', required: true, max: 40000 }))
    app.save(col)

    const registros = [
      {
        tipo: 'contratual',
        titulo: 'Bases contratuais Wechsel (43)',
        conteudo:
          'BASES CONTRATUAIS DA WECHSEL — LISTA COMPLETA\n' +
          'As 43 bases participantes do contrato LATAM x WECHSEL, com gestor, classificação,\n' +
          'porte, região, endereço e CEP. É esta a lista que responde "bases do contrato".\n' +
          'Campos: sigla | aeroporto | tipo | gestor | classificação | porte | região | cidade/UF | endereço | CEP\n' +
          '\n' +
          '- FOR | AEROPORTO INTERNACIONAL DE FORTALEZA – PINTO MARTINS | RESIDENTE | Jefferson Souza | SUPER GRANDE | HUB | Nordeste | Fortaleza/CE | Av. Senador Carlos Jereissati, 3000 – Serrinha | CEP 60741-900\n' +
          '- MRO | AEROPORTO MÁRIO PEREIRA LOPES | RESIDENTE | Felipe Chaves | GRANDE | Grande | São Paulo Interior | São Carlos/SP | Rodovia Eng. Thales de Lorena Peixoto Júnior, km 249, distrito de Água Vermelha | CEP 13578-000\n' +
          '- REC | AEROPORTO INTERNACIONAL DO RECIFE/GUARARAPES – GILBERTO FREYRE | RESIDENTE | Jefferson Souza | GRANDE | Grande | Nordeste | Recife/PE | Praça Ministro Salgado Filho, s/n – Imbiribeira | CEP 51210-902\n' +
          '- SDU | AEROPORTO SANTOS DUMONT | RESIDENTE | Jefferson Souza | SUPER GRANDE | HUB | Sudeste | Rio de Janeiro/RJ | Praça Senador Salgado Filho, s/n – Centro | CEP 20021-340\n' +
          '- GIG | AEROPORTO INTERNACIONAL DO RIO DE JANEIRO/GALEÃO – ANTÔNIO CARLOS JOBIM | RESIDENTE | Jefferson Souza | SUPER GRANDE | Grande | Sudeste | Rio de Janeiro/RJ | Av. Vinte de Janeiro, s/n – Ilha do Governador | CEP 21941-900\n' +
          '- MAO | AEROPORTO INTERNACIONAL DE MANAUS – EDUARDO GOMES | RESIDENTE | Felipe Chaves | MÉDIA | Grande | Norte | Manaus/AM | Av. Santos Dumont, 1350 – Tarumã | CEP 69041-000\n' +
          '- JPA | AEROPORTO INTERNACIONAL DE JOÃO PESSOA – PRESIDENTE CASTRO PINTO | VOLANTE | Jefferson Souza | PEQUENA | Média | Nordeste | Bayeux/PB | Aeroporto Internacional Presidente Castro Pinto, s/n – Aeroporto | CEP 58308-901\n' +
          '- SSA | AEROPORTO INTERNACIONAL DE SALVADOR – DEPUTADO LUÍS EDUARDO MAGALHÃES | RESIDENTE | Jefferson Souza | GRANDE | Grande | Nordeste | Salvador/BA | Praça Gago Coutinho, s/n – São Cristóvão | CEP 41510-045\n' +
          '- CNF | AEROPORTO INTERNACIONAL DE BELO HORIZONTE – TANCREDO NEVES/CONFINS | RESIDENTE | Jefferson Souza | GRANDE | Grande | Sudeste | Confins/MG | LMG-800, Km 7,9, s/n | CEP 33500-900\n' +
          '- PLU | AEROPORTO DE BELO HORIZONTE/PAMPULHA – CARLOS DRUMMOND DE ANDRADE | RESIDENTE | Jefferson Souza | PEQUENA | Pequena | Sudeste | Belo Horizonte/MG | Praça Bagatelle, 204 – São Luiz | CEP 31270-700\n' +
          '- BEL | AEROPORTO INTERNACIONAL DE BELÉM – VAL-DE-CANS/JÚLIO CEZAR RIBEIRO | RESIDENTE | Felipe Chaves | MÉDIA | Grande | Norte | Belém/PA | Av. Júlio César, s/n – Val-de-Cans | CEP 66115-970\n' +
          '- VCP | AEROPORTO INTERNACIONAL DE VIRACOPOS – CAMPINAS | RESIDENTE | Felipe Chaves | PEQUENA | Média | São Paulo Interior | Campinas/SP | Rodovia Santos Dumont, Km 66 – Parque Universitário de Viracopos | CEP 13052-900\n' +
          '- AJU | AEROPORTO INTERNACIONAL DE ARACAJU – SANTA MARIA | VOLANTE | Jefferson Souza | PEQUENA | Pequena | Nordeste | Aracaju/SE | Av. Senador Júlio César Leite, s/n – Santa Maria | CEP 49037-580\n' +
          '- UDI | AEROPORTO DE UBERLÂNDIA – TEN. CEL. AVIADOR CÉSAR BOMBONATO | VOLANTE | Jefferson Souza | PEQUENA | Média | Sudeste | Uberlândia/MG | Av. Sideral, 463 – Jardim Ipanema | CEP 38406-387\n' +
          '- FEN | AEROPORTO DE FERNANDO DE NORONHA – GOVERNADOR CARLOS WILSON | VOLANTE | Jefferson Souza | PEQUENA | Pequena | Nordeste | Fernando de Noronha/PE | Vila do DPV, s/n | CEP 53990-000\n' +
          '- NAT | AEROPORTO INTERNACIONAL DE NATAL – GOVERNADOR ALUÍZIO ALVES | VOLANTE | Jefferson Souza | MÉDIA | Média | Nordeste | São Gonçalo do Amarante/RN | Av. Dr. Ruy Pereira dos Santos, 3100 – Aeroporto | CEP 59290-000\n' +
          '- JDO | AEROPORTO ORLANDO BEZERRA DE MENEZES | VOLANTE | Jefferson Souza | PEQUENA | Avançada | Nordeste | Juazeiro do Norte/CE | Av. Governador Virgílio Távora, 4000 – Aeroporto | CEP 63020-735\n' +
          '- JJD | AEROPORTO REGIONAL COMANDANTE ARISTON PESSOA | VOLANTE | Jefferson Souza | PEQUENA | Avançada | Nordeste | Cruz/CE | Acesso pela CE-085, região de Cruz | CEP 62595-000\n' +
          '- MCZ | AEROPORTO INTERNACIONAL DE MACEIÓ – ZUMBI DOS PALMARES | VOLANTE | Jefferson Souza | MÉDIA | Média | Nordeste | Rio Largo/AL | Rodovia BR-104, Km 91 – Tabuleiro do Pinto | CEP 57100-971\n' +
          '- PNZ | AEROPORTO SENADOR NILO COELHO | VOLANTE | Jefferson Souza | PEQUENA | Avançada | Nordeste | Petrolina/PE | endereço não informado na planilha | CEP 56313-900\n' +
          '- THE | AEROPORTO SENADOR PETRÔNIO PORTELLA | VOLANTE | Jefferson Souza | PEQUENA | Pequena | Nordeste | Teresina/PI | Praça Santos Dumont, s/n | CEP 64006-012\n' +
          '- UNA | AEROPORTO DE UNA-COMANDATUBA | VOLANTE | Jefferson Souza | FRETAMENTO | Avançada | Nordeste | Una/BA | Ilha de Comandatuba, Una | CEP não informado na planilha\n' +
          '- UBA | AEROPORTO MÁRIO DE ALMEIDA FRANCO | VOLANTE | Jefferson Souza | PEQUENA | Avançada | Sudeste | Uberaba/MG | Avenida Nenê Sabino, nº 2706 | CEP 38055-500\n' +
          '- PHB | AEROPORTO INTERNACIONAL DE PARNAÍBA – PREFEITO DR. JOÃO SILVA FILHO | VOLANTE | Jefferson Souza | PEQUENA | Avançada | Nordeste | Parnaíba/PI | Rodovia BR-343, s/n – São Judas Tadeu | CEP 64206-260\n' +
          '- VDC | AEROPORTO GLAUBER ROCHA | VOLANTE | Jefferson Souza | PEQUENA | Avançada | Nordeste | Vitória da Conquista/BA | Rodovia Santos Dumont, BR-116, km 832 – Iguá | CEP 45105-000\n' +
          '- IOS | AEROPORTO DE ILHÉUS – JORGE AMADO | VOLANTE | Jefferson Souza | PEQUENA | Pequena | Nordeste | Ilhéus/BA | Rua Brigadeiro Eduardo Gomes, s/n – Pontal | CEP 45654-070\n' +
          '- MOC | AEROPORTO DE MONTES CLAROS – MÁRIO RIBEIRO | VOLANTE | Jefferson Souza | PEQUENA | Avançada | Sudeste | Montes Claros/MG | Avenida Comandante João Milton Prates, 2143 – Jaraguá | CEP 39404-844\n' +
          '- BPS | AEROPORTO INTERNACIONAL DE PORTO SEGURO | VOLANTE | Jefferson Souza | MÉDIA | Pequena | Nordeste | Porto Seguro/BA | Estrada do Aeroporto, s/n – Cidade Alta | CEP 45810-000\n' +
          '- VIX | AEROPORTO DE VITÓRIA – EURICO DE AGUIAR SALLES | VOLANTE | Jefferson Souza | GRANDE | Média | Sudeste | Vitória/ES | Av. Roza Helena Schorling Albuquerque, s/n – Aeroporto | CEP 29075-685\n' +
          '- BVB | AEROPORTO INTERNACIONAL DE BOA VISTA – ATLAS BRASIL CANTANHEDE | VOLANTE | Felipe Chaves | PEQUENA | Pequena | Norte | Boa Vista/RR | Praça Santos Dumont, 100 – Aeroporto | CEP 69304-650\n' +
          '- IMP | AEROPORTO DE IMPERATRIZ – PREFEITO RENATO MOREIRA | VOLANTE | Jefferson Souza | PEQUENA | Média | Nordeste | Imperatriz/MA | Av. Moacyr Spósito Ribeiro, s/n | CEP 65913-415\n' +
          '- MAB | AEROPORTO DE MARABÁ – JOÃO CORRÊA DA ROCHA | VOLANTE | Felipe Chaves | PEQUENA | Pequena | Norte | Marabá/PA | Rodovia Transamazônica, Km 1,5 – Amapá | CEP 68502-290\n' +
          '- MCP | AEROPORTO INTERNACIONAL DE MACAPÁ – ALBERTO ALCOLUMBRE | VOLANTE | Felipe Chaves | PEQUENA | Pequena | Norte | Macapá/AP | Rua Hildemar Maia, s/n – Jesus de Nazaré | CEP 68908-119\n' +
          '- PMW | AEROPORTO DE PALMAS – BRIGADEIRO LYSIAS RODRIGUES | VOLANTE | Felipe Chaves | PEQUENA | Média | Norte | Palmas/TO | Av. Teotônio Segurado, s/n – Plano Diretor Expansão Sul | CEP 77001-020\n' +
          '- PVH | AEROPORTO INTERNACIONAL DE PORTO VELHO – GOVERNADOR JORGE TEIXEIRA DE OLIVEIRA | VOLANTE | Felipe Chaves | PEQUENA | Média | Norte | Porto Velho/RO | Av. Governador Jorge Teixeira, s/n | CEP 78900-000\n' +
          '- RAO | AEROPORTO ESTADUAL DE RIBEIRÃO PRETO – DR. LEITE LOPES | VOLANTE | Felipe Chaves | PEQUENA | Pequena | São Paulo Interior | Ribeirão Preto/SP | Av. Thomaz Alberto Whately, 5005 – Jardim Aeroporto | CEP 14078-900\n' +
          '- RBR | AEROPORTO INTERNACIONAL DE RIO BRANCO – PLÁCIDO DE CASTRO | VOLANTE | Felipe Chaves | PEQUENA | Pequena | Norte | Rio Branco/AC | Av. Plácido de Castro, s/n – Vila Aeroporto | CEP 69923-900\n' +
          '- SJK | AEROPORTO INTERNACIONAL DE SÃO JOSÉ DOS CAMPOS – PROFESSOR URBANO ERNESTO STUMPF | VOLANTE | Felipe Chaves | PEQUENA | Pequena | São Paulo Interior | São José dos Campos/SP | Av. Brigadeiro Faria Lima – Parque Martim Cererê | CEP 12227-000\n' +
          '- SLZ | AEROPORTO INTERNACIONAL DE SÃO LUÍS – MARECHAL CUNHA MACHADO | VOLANTE | Jefferson Souza | PEQUENA | Média | Nordeste | São Luís/MA | Av. dos Libaneses, 3503 – Tirirical | CEP 65056-480\n' +
          '- SJP | AEROPORTO ESTADUAL DE SÃO JOSÉ DO RIO PRETO – PROFESSOR ERIBELTO MANOEL REINO | VOLANTE | Felipe Chaves | PEQUENA | Pequena | São Paulo Interior | São José do Rio Preto/SP | Av. dos Estudantes, 3505 – Vila Aeroporto | CEP 15035-010\n' +
          '- STM | AEROPORTO INTERNACIONAL DE SANTARÉM – MAESTRO WILSON FONSECA | VOLANTE | Felipe Chaves | PEQUENA | Pequena | Norte | Santarém/PA | Praça Eduardo Gomes, s/n – Aeroporto | CEP 68035-000\n' +
          '- IZA | AEROPORTO PRESIDENTE ITAMAR FRANCO | VOLANTE | Jefferson Souza | PEQUENA | Avançada | Sudeste | Goianá/MG | Rodovia MG-353, km 38, s/n | CEP 36152-000\n' +
          '- CPV | AEROPORTO PRESIDENTE JOÃO SUASSUNA | VOLANTE | Jefferson Souza | PEQUENA | Avançada | Nordeste | Campina Grande/PB | Av. Uberaba, s/n – Distrito Industrial | CEP 58418-410\n' +
          '\nTOTAIS: 43 bases — 11 residentes e 32 volantes.\n' +
          'Gestores: Jefferson Souza responde por 29 bases; Felipe Chaves por 14 bases.\n' +
          'Observação: o CEP e o endereço são do aeroporto; algumas bases têm nome de município diferente do aeroporto (JPA em Bayeux, NAT em São Gonçalo do Amarante, MCZ em Rio Largo, JJD em Cruz).',
      },
      {
        tipo: 'geral',
        titulo: 'Bases gerais da LATAM (72)',
        conteudo:
          'BASES GERAIS DA LATAM — LISTA COMPLETA\n' +
          'As 72 bases operadas pela LATAM no Brasil. Esta lista é a malha operacional da LATAM,\n' +
          'diferente das 43 bases contratuais do contrato com a Wechsel (lista separada).\n' +
          'Campos: cidade (DO) | classificação | regime da base\n' +
          '\n## Centro Oeste\n' +
          '- GOIÂNIA — GRANDE — VOLANTE\n' +
          '- CUIABÁ — MÉDIA — VOLANTE\n' +
          '- BRASÍLIA — HUB — RESIDENTE\n' +
          '- CAMPO GRANDE — PEQUENA — VOLANTE\n' +
          '- SINOP — PEQUENA — VOLANTE\n' +
          '- CALDAS NOVAS — PEQUENA — VOLANTE\n' +
          '- BONITO — PEQUENA — VOLANTE\n' +
          '- DOURADOS — PEQUENA — VOLANTE\n' +
          '\n## Grande São Paulo\n' +
          '- ACADEMIA — GRANDE — RESIDENTE\n' +
          '- CONGONHAS — GRANDE — RESIDENTE\n' +
          '- CGH — HUB — RESIDENTE\n' +
          '- GUARULHOS + Cooler + CML — SUPER HUB — RESIDENTE\n' +
          '- MUSEU — PEQUENA — VOLANTE\n' +
          '- SÃO BERNARDO — PEQUENA — VOLANTE\n' +
          '\n## Nordeste\n' +
          '- RECIFE — GRANDE — RESIDENTE\n' +
          '- JOÃO PESSOA — PEQUENA — VOLANTE\n' +
          '- ARACAJU — PEQUENA — VOLANTE\n' +
          '- SÃO LUÍS — PEQUENA — VOLANTE\n' +
          '- PETROLINA — PEQUENA — VOLANTE\n' +
          '- IMPERATRIZ — PEQUENA — VOLANTE\n' +
          '- PORTO SEGURO — MÉDIA — VOLANTE\n' +
          '- VITÓRIA DA CONQUISTA — PEQUENA — VOLANTE\n' +
          '- FORTALEZA — SUPER GRANDE — RESIDENTE\n' +
          '- MACEIÓ — MÉDIA — VOLANTE\n' +
          '- NATAL — MÉDIA — VOLANTE\n' +
          '- JUAZEIRO DO NORTE — PEQUENA — VOLANTE\n' +
          '- TERESINA — PEQUENA — VOLANTE\n' +
          '- ILHÉUS — PEQUENA — VOLANTE\n' +
          '- SALVADOR — GRANDE — RESIDENTE\n' +
          '- ILHA DE COMANDATUBA — FRETAMENTO — VOLANTE\n' +
          '- FERNANDO DE NORONHA — PEQUENA — VOLANTE\n' +
          '- PARNAÍBA — PEQUENA — VOLANTE\n' +
          '- CAMPINA GRANDE — PEQUENA — VOLANTE\n' +
          '- JERICOACOARA — PEQUENA — VOLANTE\n' +
          '\n## Norte\n' +
          '- MARABÁ — PEQUENA — VOLANTE\n' +
          '- PALMAS — PEQUENA — VOLANTE\n' +
          '- RIO BRANCO — PEQUENA — VOLANTE\n' +
          '- MACAPÁ — PEQUENA — VOLANTE\n' +
          '- BELÉM — MÉDIA — RESIDENTE\n' +
          '- MANAUS — MÉDIA — RESIDENTE\n' +
          '- BOA VISTA — PEQUENA — VOLANTE\n' +
          '- PORTO VELHO — PEQUENA — VOLANTE\n' +
          '- SANTARÉM — PEQUENA — VOLANTE\n' +
          '\n## São Paulo Interior\n' +
          '- CAMPINAS — PEQUENA — RESIDENTE\n' +
          '- SÃO CARLOS — GRANDE — RESIDENTE\n' +
          '- SÃO JOSÉ DO RIO PRETO — PEQUENA — VOLANTE\n' +
          '- RIBEIRÃO PRETO — PEQUENA — VOLANTE\n' +
          '- SÃO JOSÉ DOS CAMPOS — PEQUENA — VOLANTE\n' +
          '\n## Sudeste\n' +
          '- PAMPULHA — PEQUENA — RESIDENTE\n' +
          '- VITÓRIA — GRANDE — VOLANTE\n' +
          '- GALEÃO — SUPER GRANDE — RESIDENTE\n' +
          '- CONFINS — GRANDE — RESIDENTE\n' +
          '- MONTES CLAROS — PEQUENA — VOLANTE\n' +
          '- SANTOS DUMONT — SUPER GRANDE — RESIDENTE\n' +
          '- UBERLÂNDIA — PEQUENA — VOLANTE\n' +
          '- UBERABA — PEQUENA — VOLANTE\n' +
          '- JUIZ DE FORA — PEQUENA — VOLANTE\n' +
          '\n## Sul\n' +
          '- PASSO FUNDO — PEQUENA — VOLANTE\n' +
          '- CAXIAS DO SUL — PEQUENA — VOLANTE\n' +
          '- CHAPECÓ — PEQUENA — VOLANTE\n' +
          '- CURITIBA — GRANDE — RESIDENTE\n' +
          '- PORTO ALEGRE — SUPER GRANDE — RESIDENTE\n' +
          '- MARINGÁ — PEQUENA — VOLANTE\n' +
          '- JOINVILLE — PEQUENA — VOLANTE\n' +
          '- FOZ DO IGUAÇU — MÉDIA — VOLANTE\n' +
          '- CÁSCAVEL — PEQUENA — VOLANTE\n' +
          '- FLORIANÓPOLIS — GRANDE — RESIDENTE\n' +
          '- BLUMENAU — PEQUENA — VOLANTE\n' +
          '- JAGUARUNA — PEQUENA — VOLANTE\n' +
          '- LONDRINA — PEQUENA — VOLANTE\n' +
          '- NAVEGANTES — MÉDIA — VOLANTE\n' +
          '- PELOTAS — PEQUENA — VOLANTE\n' +
          '\nTOTAIS: 72 bases — 19 residentes e 53 volantes.\n' +
          'Classificação: PEQUENA 46, GRANDE 10, MÉDIA 8, SUPER GRANDE 4, HUB 2, SUPER HUB 1, FRETAMENTO 1.\n' +
          'Observação: a planilha mistura aeroportos com pontos que não são aeroporto (ACADEMIA, MUSEU, "CGH" repetido como HUB e CONGONHAS). Preserve os nomes como estão, mas não descreva ACADEMIA nem MUSEU como aeroporto.',
      },
    ]
    for (let i = 0; i < registros.length; i++) {
      const r = new Record(col)
      r.set('tipo', registros[i].tipo)
      r.set('titulo', registros[i].titulo)
      r.set('conteudo', registros[i].conteudo)
      app.save(r)
    }
  },
  (app) => {
    const c = app.findCollectionByNameOrId('bases_texto')
    app.delete(c)
  },
)
