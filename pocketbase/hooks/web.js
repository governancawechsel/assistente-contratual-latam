/// <reference path="../pb_data/types.d.ts" />
/**
 * Busca na web — texto e imagem — para o assistente contratual.
 *
 * O agente hospedado do Skip não tem ferramenta de busca: as "tools" dele só
 * apontam para coleções do banco. Então a busca acontece aqui, no hook, e o
 * resultado entra como contexto complementar na mensagem enviada ao agente.
 *
 * Hierarquia: o CONTRATO continua sendo a referência oficial da relação
 * Wechsel × LATAM. A web serve ao que é genérico — o que é facilities, o que é
 * manutenção predial, o que é um aeroporto, normas e conceitos técnicos.
 *
 * MONTAGEM DA CONSULTA — o ponto mais importante deste arquivo:
 * o índice da Wikipédia é baseado em relevância textual. tirar as palavras
 * "pergunta" e "gramatica", sobrando "tamanho aeroporto ilheus", faz a busca
 * casar "tamanho" com artigos de aeroporto de Maceió e Caruaru, e o alvo some.
 * Por isso a consulta usa as palavras de CONTEÚDO, e a frase só entra sem as
 * palavras interrogativas — além disso, a escolha do artigo premia o título
 * que contém o termo da pergunta, não o que tem mais palavras em comum.
 *
 * IMAGENS — o que o CÓDIGO garante (não depende do modelo obedecer):
 * - só entram imagens do Wikimedia Commons, repositório que declara licença em
 *   máquina, o que permite DESCARTAR automaticamente o que não for livre;
 * - a licença precisa estar na lista de licenças livres aceitas; "todos os
 *   direitos reservados" ou licença não identificada é descartada;
 * - arquivo com restrição adicional de uso é descartado;
 * - o título do arquivo precisa falar da pergunta (evita foto genérica);
 * - autor, licença e página de origem vão junto, sempre — a atribuição não é
 *   opcional, e o Markdown já sai pronto para o site renderizar.
 *
 * Só APIs JSON: corpo HTML grande derruba o processo do backend ao decodificar.
 * O PocketBase executa callbacks em VM separado, então toda a lógica fica
 * dentro do handler.
 */

// GET /backend/v1/_web?q=...         → contexto de texto que seria injetado
// GET /backend/v1/_web?q=...&img=1   → também mostra as imagens encontradas
routerAdd('GET', '/backend/v1/_web', (e) => {
  const q = e.requestInfo().query?.q || 'facilities'
  const querImagem = e.requestInfo().query?.img === '1'

  const UA =
    'AssistenteContratualWechsel/1.0 (duvidas sobre contrato de manutencao predial; contato governanca@wechsel.com.br)'
  const LIMITE = 2400

  // Normaliza só para COMPARAR (sem acento, minúsculo). O texto exibido
  // preserva acentos.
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

  // Palavras de ligação, interrogativas e o que não é conteúdo.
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
    é: 1,
    me: 1,
    algum: 1,
    alguma: 1,
    // interrogativas — NUNCA servem de termo de busca
    qual: 1,
    quais: 1,
    quanto: 1,
    quanta: 1,
    quantos: 1,
    quantas: 1,
    quanto_: 1,
    onde: 1,
    quando: 1,
    porque: 1,
    quem: 1,
    cujo: 1,
    sobre: 1,
    // pedidos de imagem/vídeo, que não descrevem o assunto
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
    ilustração: 1,
    explique: 1,
    explicar: 1,
    detalhe: 1,
    detalhar: 1,
    fale: 1,
    falar: 1,
    diga: 1,
    dizer: 1,
    // palavras de medida que não identificam o objeto
    tamanho: 1,
    grande: 1,
    pequeno: 1,
    area: 1,
    área: 1,
    dimensao: 1,
    dimensão: 1,
    dimensoes: 1,
    dimensões: 1,
    capacidade: 1,
    metragem: 1,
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

  /**
   * Busca na Wikipédia e ordena pelo MELHOR candidato.
   *
   * Diferente da versão anterior: o peso principal vai para quantas palavras
   * da pergunta aparecem no TÍTULO do artigo (o título nomeia o objeto), e o
   * trecho só desempata. Assim "aeroporto de ilheus" vence Maceió/Caruaru.
   */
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
      // Título vale 3, trecho vale 1.
      const score = noTitulo * 3 + noTrecho

      saida.push({
        titulo: titulo,
        score: score,
        noTitulo: noTitulo,
        totalPalavras: palavras.length,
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
    const saida = []
    const chaves = Object.keys(j.query.pages)
    for (let i = 0; i < chaves.length; i++) {
      const p = j.query.pages[chaves[i]]
      if (p && p.extract) saida.push({ titulo: p.title, texto: p.extract })
    }
    return saida
  }

  const ddg = function (termo) {
    const url =
      'https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1&q=' +
      encodeURIComponent(termo)
    const j = buscarJson(url, 10)
    if (!j) return null
    const texto = limpar(j.AbstractText || '')
    if (!texto) return null
    return { titulo: j.Heading || termo, texto: texto, fonte: j.AbstractSource || '' }
  }

  // O acervo do Commons é catalogado majoritariamente em inglês.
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

      // O TÍTULO do arquivo precisa falar da pergunta.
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

  // Consulta à Wikipédia: usa as palavras de conteúdo (sem as interrogativas).
  // É isso que faz "qual o tamanho do aeroporto de ilheus" virar a busca certa.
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

  // Aceita o artigo só quando o TÍTULO cobre boa parte da pergunta.
  // Metade das palavras no título já é bom casamento para perguntas curtas.
  const minimoTitulo = Math.max(1, Math.ceil(palavras.length / 2))
  const escolhidos = []
  for (let i = 0; i < achados.length && escolhidos.length < 2; i++) {
    if (achados[i].noTitulo >= minimoTitulo || achados[i].noTitulo >= 2) {
      escolhidos.push(achados[i].titulo)
    }
  }
  // Se nada casou no título, aceita o primeiro quando ele cobre o termo inteiro.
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

  // Nada encontrado, ou casamento fraco (pergunta de definição cujo termo não
  // é o título do artigo, como "o que é facilities"): usa a definição curta do
  // DuckDuckGo, que resolve a perífrase.
  if (blocos.length === 0 || melhor <= 1) {
    const d = ddg(termo)
    if (d) adicionar(d.titulo, d.texto, d.fonte || 'DuckDuckGo')
  }

  // ---- imagens (só quando há indício de que a pessoa quer ver algo) ----
  const pedeImagem =
    /(imagem|imagens|foto|fotos|figura|ilustra|mostre|mostra|mostrar|exemplo|mapa|planta|fachada|vista|como e |como eh )/i.test(
      chave(q) + ' ',
    )

  let imagens = []
  if (pedeImagem && palavras.length > 0) {
    imagens = buscarImagens(palavras.join(' '), palavras)
    if (imagens.length === 0) {
      const equiv = equivalentesDe(chave(termo))
      for (let i = 0; i < equiv.length && imagens.length === 0; i++) {
        const palavrasEn = equiv[i].split(' ')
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
    idioma: idioma,
    candidatos: achados.length,
    topo: achados.slice(0, 3).map(function (a) {
      return { titulo: a.titulo, noTitulo: a.noTitulo, score: a.score }
    }),
    escolhidos: escolhidos,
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
