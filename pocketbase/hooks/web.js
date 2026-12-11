/// <reference path="../pb_data/types.d.ts" />
/**
 * Busca na web — texto, ficha técnica, localização e imagem — para o
 * assistente contratual.
 *
 * O agente hospedado do Skip não tem ferramenta de busca: as "tools" dele só
 * apontam para coleções do banco. Então a busca acontece aqui, no hook, e o
 * resultado entra como contexto complementar na mensagem enviada ao agente.
 *
 * Hierarquia: o CONTRATO continua sendo a referência oficial da relação
 * Wechsel × LATAM. A web serve ao que é genérico.
 *
 * FONTES — todas gratuitas, sem chave e sem cadastro:
 * 1. Wikipédia (pt/en) por `list=search` + `prop=extracts`: texto do verbete.
 * 2. Infobox da Wikipédia por `action=parse&prop=wikitext`: a FICHA TÉCNICA do
 *    aeroporto (pista, capacidade, passageiros, IATA/ICAO, administração). Para
 *    pergunta sobre base da LATAM o dado estruturado vale mais que o texto.
 * 3. OpenStreetMap/Nominatim: localização e nome oficial do aeródromo.
 * 4. Wikimedia Commons: imagens, com licença conferida no código.
 * 5. DuckDuckGo: definição curta, para perífrase.
 *
 * MONTAGEM DA CONSULTA (o que mais custou acertar):
 * o índice da Wikipédia é textual. Mantendo "qual" e "tamanho" na busca,
 * "qual o tamanho do aeroporto de ilheus" casava com artigos de Maceió e
 * Caruaru, e o alvo sumia. Por isso:
 * - a consulta usa as palavras de CONTEÚDO (sem interrogativas nem medidas);
 * - a escolha do artigo premia o TÍTULO, que nomeia o objeto da pergunta;
 * - o resultado mantém a ordem da escolha (a API devolve as páginas em ordem
 *   arbitrária, e sem reordenar o trecho da "Lista de aeroportos" vinha antes
 *   do artigo do aeroporto perguntado).
 *
 * PERÍFRASE: "o que é facilities" não tem artigo em português com esse título
 * (é "Gestão de instalações"). A ordem das tentativas resolve:
 * 1. Wikipédia pt com as palavras de conteúdo;
 * 2. Wikipédia en, quando o pt não casar;
 * 3. equivalente em inglês (dicionário abaixo), que acha "Facility management";
 * 4. DuckDuckGo para a definição curta.
 *
 * ARMADILHAS DO DUCKDUCKGO (testadas, não supostas):
 * - ele responde pelo TERMO, não pela frase: "o que e facilities" devolve vazio;
 * - o cabeçalho Accept-Language com pt-BR faz a API devolver VAZIO; sem ele vem
 *   o abstract. Por isso a chamada do DDG monta os próprios cabeçalhos.
 *
 * IMAGENS — o que o CÓDIGO garante (não depende do modelo obedecer):
 * - só entram imagens do Wikimedia Commons, que declara licença em máquina;
 * - a licença precisa estar na lista de licenças livres aceitas;
 * - arquivo com restrição adicional de uso é descartado;
 * - o título do arquivo precisa falar da pergunta;
 * - autor, licença e página de origem vão junto, sempre.
 *
 * Só APIs JSON: corpo HTML grande derruba o processo do backend ao decodificar.
 * O PocketBase executa callbacks em VM separado — tudo dentro do handler.
 */

// GET /backend/v1/_web?q=...         → contexto de texto que seria injetado
// GET /backend/v1/_web?q=...&img=1   → também mostra as imagens encontradas
routerAdd('GET', '/backend/v1/_web', (e) => {
  const q = e.requestInfo().query?.q || 'facilities'
  const querImagem = e.requestInfo().query?.img === '1'

  const UA =
    'AssistenteContratualWechsel/1.0 (duvidas sobre contrato de manutencao predial; contato governanca@wechsel.com.br)'
  const LIMITE = 2400

  const chave = function (s) {
    return String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim()
  }
  const limpar = function (s) {
    return String(s || '')
      .replace(/\s+/g, ' ')
      .trim()
  }
  const semTags = function (s) {
    return limpar(String(s || '').replace(/<[^>]*>/g, ' '))
  }

  const buscarJson = function (url, seg) {
    try {
      const res = $http.send({
        url: url,
        method: 'GET',
        timeout: seg || 10,
        headers: {
          'User-Agent': UA,
          Accept: 'application/json',
          'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
        },
      })
      if (res.statusCode !== 200) return null
      return res.json || null
    } catch (err) {
      return null
    }
  }

  // Palavras de ligação, interrogativas, pedidos e medidas: não identificam o
  // objeto da pergunta e não podem virar termo de busca.
  const VAZIAS = {
    o: 1,
    a: 1,
    os: 1,
    as: 1,
    de: 1,
    da: 1,
    do: 1,
    das: 1,
    dos: 1,
    e: 1,
    em: 1,
    no: 1,
    na: 1,
    nos: 1,
    nas: 1,
    que: 1,
    um: 1,
    uma: 1,
    para: 1,
    por: 1,
    com: 1,
    se: 1,
    ao: 1,
    aos: 1,
    como: 1,
    the: 1,
    of: 1,
    what: 1,
    is: 1,
    an: 1,
    to: 1,
    tem: 1,
    ser: 1,
    sao: 1,
    me: 1,
    algum: 1,
    alguma: 1,
    qual: 1,
    quais: 1,
    quanto: 1,
    quanta: 1,
    quantos: 1,
    quantas: 1,
    onde: 1,
    quando: 1,
    porque: 1,
    quem: 1,
    cujo: 1,
    sobre: 1,
    mostra: 1,
    mostrar: 1,
    mostre: 1,
    imagem: 1,
    imagens: 1,
    foto: 1,
    fotos: 1,
    figura: 1,
    ver: 1,
    quero: 1,
    pode: 1,
    poderia: 1,
    gostaria: 1,
    exemplo: 1,
    exemplos: 1,
    ilustracao: 1,
    explique: 1,
    explicar: 1,
    detalhe: 1,
    detalhar: 1,
    fale: 1,
    falar: 1,
    diga: 1,
    dizer: 1,
    existe: 1,
    tamanho: 1,
    grande: 1,
    pequeno: 1,
    area: 1,
    dimensao: 1,
    dimensoes: 1,
    capacidade: 1,
    metragem: 1,
    metros: 1,
  }

  const palavrasDe = function (termo) {
    const partes = chave(termo).split(' ')
    const saida = []
    for (let i = 0; i < partes.length; i++) {
      const p = partes[i]
      if (p.length >= 3 && !VAZIAS[p]) saida.push(p)
    }
    return saida
  }

  // Busca na Wikipédia e pontua pelo TÍTULO (peso 3) e trecho (peso 1).
  const wikiBuscar = function (idioma, termo, limite, palavras) {
    const url =
      'https://' +
      idioma +
      '.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=' +
      (limite || 6) +
      '&srsearch=' +
      encodeURIComponent(termo)
    const j = buscarJson(url, 10)
    if (!j || !j.query || !j.query.search) return []

    const saida = []
    for (let i = 0; i < j.query.search.length; i++) {
      const item = j.query.search[i]
      const titulo = limpar(item.title || '')
      const trecho = limpar(String(item.snippet || '').replace(/<[^>]*>/g, ''))
      const tituloChave = chave(titulo)
      const trechoChave = chave(trecho)

      let noTitulo = 0
      let noTrecho = 0
      for (let k = 0; k < palavras.length; k++) {
        if (tituloChave.indexOf(palavras[k]) >= 0) noTitulo++
        else if (trechoChave.indexOf(palavras[k]) >= 0) noTrecho++
      }
      saida.push({
        titulo: titulo,
        score: noTitulo * 3 + noTrecho,
        noTitulo: noTitulo,
      })
    }
    saida.sort(function (a, b) {
      return b.score - a.score
    })
    return saida
  }

  const wikiExtratos = function (idioma, titulos) {
    if (!titulos || titulos.length === 0) return []
    const url =
      'https://' +
      idioma +
      '.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&format=json&redirects=1&titles=' +
      encodeURIComponent(titulos.join('|'))
    const j = buscarJson(url, 12)
    if (!j || !j.query || !j.query.pages) return []

    // A API devolve as páginas em ordem arbitrária de id. Aqui o resultado é
    // reordenado conforme a ordem pedida — essa ordem JÁ é a relevância
    // calculada, e sem isso o trecho da "Lista de aeroportos" vinha antes do
    // artigo do aeroporto perguntado.
    const porTitulo = {}
    const chaves = Object.keys(j.query.pages)
    for (let i = 0; i < chaves.length; i++) {
      const p = j.query.pages[chaves[i]]
      if (p && p.extract) porTitulo[chave(p.title)] = { titulo: p.title, texto: p.extract }
    }
    const saida = []
    for (let k = 0; k < titulos.length; k++) {
      const achado = porTitulo[chave(titulos[k])]
      if (achado) {
        saida.push(achado)
        delete porTitulo[chave(titulos[k])]
      }
    }
    for (const t in porTitulo) saida.push(porTitulo[t])
    return saida
  }

  // DuckDuckGo: definição curta, com cabeçalhos próprios (o Accept-Language em
  // pt-BR faz a API devolver vazio). Devolve 'ERRO', null ou o objeto.
  const ddg = function (termoBusca) {
    const url =
      'https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1&q=' +
      encodeURIComponent(termoBusca)
    let res
    try {
      res = $http.send({
        url: url,
        method: 'GET',
        timeout: 10,
        headers: { 'User-Agent': UA, Accept: 'application/json' },
      })
    } catch (err) {
      return 'ERRO'
    }
    if (res.statusCode !== 200) return 'ERRO'
    let j = null
    try {
      j = res.json || null
    } catch (err) {
      return 'ERRO'
    }
    if (!j) return 'ERRO'
    const texto = limpar(j.AbstractText || j.Definition || '')
    if (!texto) return null
    return {
      titulo: j.Heading || j.Entity || termoBusca,
      texto: texto,
      fonte: j.AbstractSource || j.DefinitionSource || '',
    }
  }

  /**
   * Ficha técnica do aeroporto, extraída da infobox da Wikipédia.
   *
   * Para as bases da LATAM o que interessa não é o texto corrido do artigo, é o
   * DADO: comprimento de pista, capacidade do terminal, passageiros/ano, código
   * IATA/ICAO, administração/concessionária. A infobox traz isso de forma
   * estável, e action=parse com prop=wikitext devolve o wikitexto bruto.
   */
  const fichaTecnica = function (idioma, titulo) {
    const url =
      'https://' +
      idioma +
      '.wikipedia.org/w/api.php?action=parse&format=json&prop=wikitext&section=0&page=' +
      encodeURIComponent(titulo)
    const j = buscarJson(url, 12)
    if (!j || !j.parse || !j.parse.wikitext) return null
    const wt = String(j.parse.wikitext['*'] || '')
    if (!wt) return null

    const CAMPOS = [
      { rotulo: 'IATA', nomes: ['iata'] },
      { rotulo: 'ICAO', nomes: ['icao'] },
      { rotulo: 'Comprimento da pista', nomes: ['comprimento', 'length'] },
      { rotulo: 'Pista', nomes: ['pistas', 'pista', 'runway'] },
      { rotulo: 'Capacidade', nomes: ['capacidade', 'capacity'] },
      { rotulo: 'Passageiros', nomes: ['passageiros', 'passengers'] },
      { rotulo: 'Movimento', nomes: ['movimento', 'movement'] },
      { rotulo: 'Altitude', nomes: ['altitude', 'elevation'] },
      { rotulo: 'Administracao', nomes: ['administracao', 'operator', 'owner'] },
      { rotulo: 'Concessionaria', nomes: ['concessionaria', 'concession'] },
      { rotulo: 'Cidade servida', nomes: ['serve', 'city_served', 'location'] },
      { rotulo: 'Inauguracao', nomes: ['inauguracao', 'opened'] },
    ]

    const achados = []
    const linhas = wt.split('\n')
    for (let c = 0; c < CAMPOS.length; c++) {
      const campo = CAMPOS[c]
      for (let l = 0; l < linhas.length; l++) {
        const m = linhas[l].match(/^\s*\|\s*([^=]+?)\s*=\s*(.*)$/)
        if (!m) continue
        const nomeCampo = chave(String(m[1]).replace(/[_-]/g, ' '))
        let bateu = false
        for (let n = 0; n < campo.nomes.length; n++) {
          if (nomeCampo.indexOf(chave(campo.nomes[n])) >= 0) {
            bateu = true
            break
          }
        }
        if (!bateu) continue
        let valor = String(m[2] || '')
        // limpa link wiki, predefinição, referência e negrito
        valor = valor.replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, '$1')
        valor = valor.replace(/\[\[|\]\]/g, '')
        valor = valor.replace(/\{\{[^{}]*\}\}/g, '')
        valor = valor.replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, '')
        valor = valor.replace(/<ref[^>]*\/>/g, '')
        valor = valor.replace(/'{2,}/g, '')
        valor = semTags(valor)
        if (valor && valor.length <= 160) achados.push(campo.rotulo + ': ' + valor)
        break
      }
    }
    if (achados.length === 0) return null
    return achados
  }

  /**
   * Localização pelo OpenStreetMap (Nominatim) — sem chave e sem cadastro.
   * Liga a pergunta ao lugar físico: acha o aeródromo de uma cidade e devolve
   * a coordenada, que serve para conferir onde a base está.
   */
  const localizacaoOsm = function (consulta) {
    const url =
      'https://nominatim.openstreetmap.org/search?format=json&limit=2&q=' +
      encodeURIComponent(consulta)
    let res
    try {
      res = $http.send({
        url: url,
        method: 'GET',
        timeout: 10,
        headers: { 'User-Agent': UA, Accept: 'application/json' },
      })
    } catch (err) {
      return []
    }
    if (res.statusCode !== 200) return []
    let lista = null
    try {
      lista = res.json || null
    } catch (err) {
      return []
    }
    if (!lista || !lista.length) return []
    const saida = []
    for (let i = 0; i < lista.length; i++) {
      const item = lista[i]
      if (!item || !item.display_name) continue
      saida.push({
        nome: String(item.display_name).split(',')[0].slice(0, 90),
        completo: String(item.display_name).slice(0, 160),
        lat: String(item.lat || '').slice(0, 9),
        lon: String(item.lon || '').slice(0, 9),
      })
    }
    return saida
  }

  // Equivalente em inglês: o acervo do Commons e a Wikipédia em inglês usam
  // esses termos, e é o que resolve perífrase em português.
  const EQUIVALENTES = {
    'manutencao predial': 'building maintenance',
    manutencao: 'maintenance',
    predial: 'building',
    predio: 'building',
    edificio: 'building',
    facilities: 'facility management',
    aeroporto: 'airport',
    aeroportos: 'airport',
    terminal: 'airport terminal',
    pista: 'runway',
    telhado: 'roof',
    cobertura: 'roof',
    elevador: 'elevator',
    escada: 'staircase',
    'ar condicionado': 'air conditioning',
    climatizacao: 'HVAC',
    refrigeracao: 'refrigeration',
    gerador: 'electric generator',
    energia: 'electric power',
    eletrica: 'electrical installation',
    eletrico: 'electrical',
    hidraulica: 'plumbing',
    hidraulico: 'plumbing',
    tubulacao: 'piping',
    esgoto: 'sewage',
    pintura: 'painting',
    limpeza: 'cleaning',
    jardinagem: 'gardening',
    obra: 'construction site',
    estrutura: 'structure',
    concreto: 'concrete',
    impermeabilizacao: 'waterproofing',
    incendio: 'fire safety',
    extintor: 'fire extinguisher',
    sprinkler: 'fire sprinkler',
    subestacao: 'electrical substation',
    'quadro eletrico': 'electrical panel',
    andaime: 'scaffolding',
    ferramenta: 'hand tool',
    epi: 'personal protective equipment',
  }

  const equivalentesDe = function (termoChave) {
    const saida = []
    for (const pt in EQUIVALENTES) {
      if (termoChave.indexOf(pt) >= 0) saida.push(EQUIVALENTES[pt])
    }
    return saida
  }

  /** Imagens do Commons com licença livre e casamento no título do arquivo. */
  const buscarImagens = function (termoBusca, palavras) {
    const url =
      'https://commons.wikimedia.org/w/api.php?action=query&format=json' +
      '&generator=search&gsrnamespace=6&gsrlimit=14' +
      '&gsrsearch=' +
      encodeURIComponent(termoBusca) +
      '&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=1000'

    const j = buscarJson(url, 12)
    if (!j || !j.query || !j.query.pages) return []

    const LIVRES = [
      'cc0',
      'cc by',
      'cc-by',
      'public domain',
      'dominio publico',
      'domínio público',
      'pd-',
      'gfdl',
      'fal',
      'art libre',
      'attribution',
    ]

    const saida = []
    const chaves = Object.keys(j.query.pages)
    for (let i = 0; i < chaves.length; i++) {
      const p = j.query.pages[chaves[i]]
      if (!p || !p.imageinfo || !p.imageinfo[0]) continue
      const ii = p.imageinfo[0]

      const mime = String(ii.mime || '')
      if (mime && mime.indexOf('image/') !== 0) continue
      if (mime && mime.indexOf('svg') >= 0) continue

      const em = ii.extmetadata || {}
      const valor = function (k) {
        const v = em[k] && em[k].value !== undefined ? em[k].value : ''
        return semTags(v)
      }

      const licenca = valor('LicenseShortName')
      const licencaUrl = valor('LicenseUrl')
      const autor = valor('Artist') || valor('Credit') || 'Autor não informado'
      const tituloArquivo = String(p.title || '').replace(/^File:/i, '')

      const licencaChave = chave(licenca + ' ' + licencaUrl)
      let livre = false
      for (let k = 0; k < LIVRES.length; k++) {
        if (licencaChave.indexOf(LIVRES[k]) >= 0) {
          livre = true
          break
        }
      }
      if (!livre) continue
      if (chave(valor('Restrictions')).length > 0) continue

      const tituloChave = chave(tituloArquivo)
      const alvo = chave(tituloArquivo + ' ' + valor('ImageDescription'))
      let noTitulo = 0
      let acertos = 0
      for (let k = 0; k < palavras.length; k++) {
        if (tituloChave.indexOf(palavras[k]) >= 0) noTitulo++
        if (alvo.indexOf(palavras[k]) >= 0) acertos++
      }
      if (noTitulo === 0) continue

      saida.push({
        titulo: tituloArquivo,
        url: String(ii.thumburl || ii.url || ''),
        pagina: String(ii.descriptionurl || ''),
        autor: autor.slice(0, 90),
        licenca: String(licenca || '').slice(0, 80),
        licencaUrl: String(licencaUrl || ''),
        acertos: noTitulo * 2 + acertos,
      })
    }
    saida.sort(function (a, b) {
      return b.acertos - a.acertos
    })
    return saida.slice(0, 3)
  }

  const markdownImagem = function (img) {
    const alt = limpar(img.titulo)
      .replace(/[\[\]]/g, '')
      .slice(0, 90)
    let md = '![' + alt + '](' + img.url + ')'
    md += '\n  *Imagem: ' + img.autor
    if (img.licenca) md += ' — ' + img.licenca
    if (img.pagina) md += ', via Wikimedia Commons (' + img.pagina + ')'
    else md += ', via Wikimedia Commons'
    md += '.*'
    return md
  }

  const termo = limpar(q).slice(0, 200)
  const palavras = palavrasDe(termo)
  const consultaWiki = palavras.length > 0 ? palavras.join(' ') : termo

  let achados = wikiBuscar('pt', consultaWiki, 6, palavras)
  let idioma = 'pt'
  let melhor = achados.length > 0 ? achados[0].score : 0

  if (melhor === 0 || achados.length === 0) {
    const en = wikiBuscar('en', consultaWiki, 6, palavras)
    if (en.length > 0 && en[0].score >= melhor) {
      achados = en
      idioma = 'en'
      melhor = en[0].score
    }
  }

  // Aceita o artigo quando o TÍTULO cobre boa parte da pergunta.
  const minimoTitulo = Math.max(1, Math.ceil(palavras.length / 2))
  const escolhidos = []
  for (let i = 0; i < achados.length && escolhidos.length < 2; i++) {
    if (achados[i].noTitulo >= minimoTitulo || achados[i].noTitulo >= 2) {
      escolhidos.push(achados[i].titulo)
    }
  }
  if (escolhidos.length === 0 && achados.length > 0 && achados[0].noTitulo >= 1) {
    escolhidos.push(achados[0].titulo)
  }

  const blocos = []
  let total = 0
  const adicionar = function (rotulo, texto, fonte) {
    const t = limpar(texto)
    if (!t || t.length < 40) return
    const espaco = LIMITE - total
    if (espaco < 150) return
    const trecho = t.length > espaco - 70 ? t.slice(0, espaco - 70).trim() + '…' : t
    blocos.push('- ' + rotulo + (fonte ? ' (' + fonte + ')' : '') + ': ' + trecho)
    total += trecho.length + rotulo.length + 10
  }

  if (escolhidos.length > 0) {
    const extratos = wikiExtratos(idioma, escolhidos)
    for (let i = 0; i < extratos.length; i++) {
      adicionar(
        extratos[i].titulo,
        extratos[i].texto,
        idioma === 'pt' ? 'Wikipédia' : 'Wikipédia (en)',
      )
    }
  }

  // Ficha técnica: quando o artigo escolhido é de aeroporto, a infobox traz o
  // dado que realmente responde pergunta de base (pista, capacidade, IATA).
  let ficha = null
  if (escolhidos.length > 0) {
    ficha = fichaTecnica(idioma, escolhidos[0])
    if (ficha && ficha.length > 0) {
      const linhas = []
      for (let i = 0; i < ficha.length; i++) linhas.push('  - ' + ficha[i])
      blocos.push(
        '- Ficha técnica de ' +
          escolhidos[0] +
          ' (infobox da Wikipédia, ' +
          (idioma === 'pt' ? 'pt' : 'en') +
          '):\n' +
          linhas.join('\n'),
      )
      total += 120
    }
  }

  let ddgEstado = 'nao-tentado'
  if (blocos.length === 0 || melhor <= 1) {
    const dDdg = ddg(termo)
    if (dDdg === 'ERRO') {
      ddgEstado = 'falhou'
    } else if (dDdg) {
      ddgEstado = 'ok'
      adicionar(dDdg.titulo, dDdg.texto, dDdg.fonte || 'DuckDuckGo')
    } else {
      ddgEstado = 'sem-definicao'
    }
  }

  // Localização no OpenStreetMap: para pergunta sobre base/aeroporto, a
  // coordenada e o nome oficial do aeródromo ajudam a situar a resposta.
  const pedeLugar =
    /(base|bases|aeroporto|aerodromo|aeródromo|onde fica|localiza|endereco|endereço|coordenada)/i.test(
      chave(q) + ' ',
    )
  let local = []
  if (pedeLugar && palavras.length > 0) {
    local = localizacaoOsm(palavras.join(' '))
    if (local.length > 0) {
      const l0 = local[0]
      blocos.push(
        '- Localização (OpenStreetMap/Nominatim): ' +
          l0.nome +
          ' — coordenadas ' +
          l0.lat +
          ', ' +
          l0.lon +
          ' (' +
          l0.completo +
          ')',
      )
      total += 140
    }
  }

  // Último recurso, e o que resolve perífrase de verdade: o equivalente em
  // inglês, buscado na Wikipédia em inglês. "facilities" não tem artigo em
  // português com esse título — o artigo é "Facility management".
  if (blocos.length === 0) {
    const equiv = equivalentesDe(chave(termo))
    for (let i = 0; i < equiv.length && blocos.length === 0; i++) {
      const palavrasEn = equiv[i].split(' ')
      const achadosEn = wikiBuscar('en', equiv[i], 4, palavrasEn)
      if (achadosEn.length > 0 && achadosEn[0].noTitulo >= 1) {
        const exEn = wikiExtratos('en', [achadosEn[0].titulo])
        for (let k = 0; k < exEn.length; k++) {
          adicionar(exEn[k].titulo, exEn[k].texto, 'Wikipédia (en)')
        }
      }
    }
  }

  // ---- imagens ----
  const pedeImagem =
    /(imagem|imagens|foto|fotos|figura|ilustra|mostre|mostra|mostrar|exemplo|mapa|planta|fachada|vista|como e |como eh )/i.test(
      chave(q) + ' ',
    )

  let imagens = []
  if (pedeImagem && palavras.length > 0) {
    imagens = buscarImagens(palavras.join(' '), palavras)
    if (imagens.length === 0) {
      const equivImg = equivalentesDe(chave(termo))
      for (let i = 0; i < equivImg.length && imagens.length === 0; i++) {
        const palavrasEn = equivImg[i].split(' ')
        imagens = buscarImagens(palavrasEn.join(' '), palavrasEn)
      }
    }
  }

  let blocoImagens = ''
  if (imagens.length > 0) {
    const linhas = []
    for (let i = 0; i < imagens.length; i++) linhas.push(markdownImagem(imagens[i]))
    blocoImagens =
      '\n\nIMAGENS DISPONÍVEIS (Wikimedia Commons, licença livre verificada). ' +
      'Só inclua se a pessoa pediu para ver ou se ajudam de fato a entender o assunto, ' +
      'e copie o Markdown exatamente como está, mantendo a linha de atribuição (autor, licença e origem):\n' +
      linhas.join('\n')
  }

  const contexto =
    blocos.length === 0
      ? ''
      : 'CONTEXTO COMPLEMENTAR DA WEB (informação pública, obtida agora; use apenas se ajudar):\n' +
        blocos.join('\n') +
        '\nFIM DO CONTEXTO DA WEB.'

  return e.json(200, {
    pergunta: q,
    consulta: consultaWiki,
    ddg: ddgEstado,
    idioma: idioma,
    candidatos: achados.length,
    topo: achados.slice(0, 3).map(function (a) {
      return { titulo: a.titulo, noTitulo: a.noTitulo, score: a.score }
    }),
    escolhidos: escolhidos,
    ficha: ficha,
    local: local,
    tamanho: contexto.length,
    contexto: contexto,
    pedeImagem: pedeImagem,
    imagensEncontradas: imagens.length,
    blocoImagens: blocoImagens,
    imagens: querImagem
      ? imagens.map(function (i) {
          return {
            titulo: i.titulo,
            autor: i.autor,
            licenca: i.licenca,
            licencaUrl: i.licencaUrl,
            pagina: i.pagina,
            url: i.url,
            markdown: markdownImagem(i),
          }
        })
      : undefined,
  })
})
