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
  // Remove marcação HTML que vem dentro dos metadados do Commons.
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
    qual: 1,
    quais: 1,
    the: 1,
    of: 1,
    what: 1,
    is: 1,
    an: 1,
    to: 1,
    tem: 1,
    ser: 1,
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
    me: 1,
    uma: 1,
    algum: 1,
    alguma: 1,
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

  // Busca títulos e pontua pelo casamento com as palavras da pergunta.
  const wikiBuscar = function (idioma, termo, limite, palavras) {
    const url =
      'https://' +
      idioma +
      '.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=' +
      (limite || 5) +
      '&srsearch=' +
      encodeURIComponent(termo)
    const j = buscarJson(url, 10)
    if (!j || !j.query || !j.query.search) return []

    const saida = []
    for (let i = 0; i < j.query.search.length; i++) {
      const item = j.query.search[i]
      const titulo = limpar(item.title || '')
      const trecho = limpar(String(item.snippet || '').replace(/<[^>]*>/g, ''))
      const alvo = chave(titulo + ' ' + trecho)
      const tituloChave = chave(titulo)

      let acertos = 0
      for (let k = 0; k < palavras.length; k++) {
        if (alvo.indexOf(palavras[k]) >= 0) acertos++
        if (tituloChave.indexOf(palavras[k]) >= 0) acertos += 2
      }
      saida.push({ titulo: titulo, score: acertos })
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

  // O acervo do Commons é catalogado majoritariamente em inglês: para temas
  // técnicos recorrentes, busca-se também o equivalente em inglês.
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

  /**
   * Busca imagens no Wikimedia Commons — repositório com licença declarada em
   * máquina, o que permite DESCARTAR automaticamente o que não for livre.
   *
   * Devolve só o que passa no filtro de licença E no filtro de assunto. Cada
   * item traz autor, licença, link da licença e a página do arquivo.
   */
  const buscarImagens = function (termoBusca, palavras) {
    const url =
      'https://commons.wikimedia.org/w/api.php?action=query&format=json' +
      '&generator=search&gsrnamespace=6&gsrlimit=14' +
      '&gsrsearch=' +
      encodeURIComponent(termoBusca) +
      '&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=1000'

    const j = buscarJson(url, 12)
    if (!j || !j.query || !j.query.pages) return []

    // Licenças livres aceitas (prefixos). Qualquer outra é descartada.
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

      // Só formatos que o navegador mostra direto.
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

      // Filtro de licença: sem licença declarada ou fora da lista, descarta.
      const licencaChave = chave(licenca + ' ' + licencaUrl)
      let livre = false
      for (let k = 0; k < LIVRES.length; k++) {
        if (licencaChave.indexOf(LIVRES[k]) >= 0) {
          livre = true
          break
        }
      }
      if (!livre) continue
      // Arquivo com restrição adicional de uso (marca, personalidade, etc.).
      if (chave(valor('Restrictions')).length > 0) continue

      // Filtro de assunto: o TÍTULO do arquivo precisa falar da pergunta.
      // A descrição de muitas fotos do Commons é genérica, então ela só ajuda
      // como desempate — nunca salva sozinha um arquivo fora do tema
      // ("Teatro Amazonas" saiu para "manutenção predial").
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
        licenca: String(licenca || '').slice(0, 40),
        licencaUrl: String(licencaUrl || ''),
        acertos: noTitulo * 2 + acertos,
      })
    }
    saida.sort(function (a, b) {
      return b.acertos - a.acertos
    })
    return saida.slice(0, 3)
  }

  /** Markdown da imagem já com a atribuição embaixo. */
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

  // Usa a Wikipédia do idioma da pergunta; se o casamento for fraco, tenta inglês.
  let achados = wikiBuscar('pt', termo, 5, palavras)
  let idioma = 'pt'
  let melhor = achados.length > 0 ? achados[0].score : 0

  if (melhor === 0 || achados.length === 0) {
    const en = wikiBuscar('en', termo, 5, palavras)
    if (en.length > 0 && en[0].score >= melhor) {
      achados = en
      idioma = 'en'
      melhor = en[0].score
    }
  }

  // Só aceita artigo com casamento forte: no mínimo 2 acertos e ao menos
  // metade das palavras da pergunta. Melhor não citar do que citar errado.
  const minimo = Math.max(2, Math.ceil(palavras.length / 2))
  const escolhidos = []
  for (let i = 0; i < achados.length && escolhidos.length < 2; i++) {
    if (achados[i].score >= minimo) escolhidos.push(achados[i].titulo)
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

  if (blocos.length === 0) {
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

    // Segunda (e última) tentativa: o equivalente em inglês do tema.
    if (imagens.length === 0) {
      const equiv = equivalentesDe(chave(termo))
      for (let i = 0; i < equiv.length && imagens.length === 0; i++) {
        const palavrasEn = equiv[i].split(' ')
        imagens = buscarImagens(palavrasEn.join(' '), palavrasEn)
      }
    }
  }

  // Contexto entregue ao modelo: texto + as imagens com a atribuição pronta.
  let blocoImagens = ''
  if (imagens.length > 0) {
    const linhas = []
    for (let i = 0; i < imagens.length; i++) {
      linhas.push(markdownImagem(imagens[i]))
    }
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
    idioma: idioma,
    candidatos: achados.length,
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
