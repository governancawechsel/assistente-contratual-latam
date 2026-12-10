/// <reference path="../pb_data/types.d.ts" />
/**
 * Busca na web para o assistente contratual.
 *
 * O agente hospedado do Skip não tem ferramenta de busca: as "tools" dele só
 * apontam para coleções do banco. Então a busca acontece aqui, no hook, e o
 * resultado entra como contexto complementar na mensagem enviada ao agente.
 *
 * Hierarquia: o CONTRATO continua sendo a referência oficial da relação
 * Wechsel × LATAM. A web serve ao que é genérico — o que é facilities, o que é
 * manutenção predial, o que é um aeroporto, normas e conceitos técnicos.
 *
 * Só APIs JSON: corpo HTML grande derruba o processo do backend ao decodificar.
 * O PocketBase executa callbacks em VM separado, então toda a lógica fica
 * dentro do handler.
 */

// GET /backend/v1/_web?q=...  → mostra o contexto que seria injetado
routerAdd('GET', '/backend/v1/_web', (e) => {
  const UA =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36'
  const LIMITE = 2400

  const q = e.requestInfo().query?.q || 'facilities'
  const nativo = e.requestInfo().query?.nativo === '1'

  const semAcento = function (s) {
    return String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
  }
  const limpar = function (s) {
    return semAcento(s).replace(/\s+/g, ' ').trim()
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

  // Busca títulos; devolve [{titulo, trecho, score}]
  const wikiBuscar = function (idioma, termo, limite) {
    const url =
      'https://' +
      idioma +
      '.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=' +
      (limite || 4) +
      '&srsearch=' +
      encodeURIComponent(termo)
    const j = buscarJson(url, 10)
    if (!j || !j.query || !j.query.search) return []

    // Palavras da pergunta, sem palavras vazias, para pontuar o resultado.
    const ignore = {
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
      e: 1,
      the: 1,
      of: 1,
      what: 1,
      is: 1,
      a: 1,
      an: 1,
      to: 1,
    }
    const palavras = []
    const partes = limpar(termo).toLowerCase().split(' ')
    for (let i = 0; i < partes.length; i++) {
      const p = partes[i]
      if (p.length >= 3 && !ignore[p]) palavras.push(p)
    }

    const saida = []
    for (let i = 0; i < j.query.search.length; i++) {
      const item = j.query.search[i]
      const titulo = String(item.title || '')
      const trecho = limpar(String(item.snippet || '').replace(/<[^>]*>/g, ''))
      const alvo = limpar(titulo + ' ' + trecho).toLowerCase()
      let acertos = 0
      for (let k = 0; k < palavras.length; k++) {
        if (alvo.indexOf(palavras[k]) >= 0) acertos++
      }
      // Peso maior quando a palavra aparece no título do artigo.
      const tituloMin = limpar(titulo).toLowerCase()
      for (let k = 0; k < palavras.length; k++) {
        if (tituloMin.indexOf(palavras[k]) >= 0) acertos += 2
      }
      saida.push({ titulo: titulo, trecho: trecho, score: acertos, palavras: palavras.length })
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

  // Cache em memória do processo (evita repetir a mesma busca na mesma pergunta).
  const termo = limpar(q).slice(0, 200)

  // 1) Tenta português e, se não houver bom casamento, inglês.
  let achados = wikiBuscar('pt', termo, 4)
  let idioma = 'pt'

  const melhor = achados.length > 0 ? achados[0].score : 0
  const precisaMais = achados.length === 0 || melhor === 0

  if (precisaMais) {
    const en = wikiBuscar('en', termo, 4)
    if (en.length > 0 && (en[0].score > melhor || achados.length === 0)) {
      achados = en
      idioma = 'en'
    }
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

  // Usa até dois artigos com melhor pontuação.
  const escolhidos = []
  for (let i = 0; i < achados.length && escolhidos.length < 2; i++) {
    if (achados[i].score > 0) escolhidos.push(achados[i].titulo)
  }
  if (escolhidos.length === 0 && achados.length > 0) escolhidos.push(achados[0].titulo)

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

  // Se ainda não há nada útil, tenta a definição curta do DuckDuckGo.
  if (blocos.length === 0) {
    const d = ddg(termo)
    if (d) adicionar(d.titulo, d.texto, d.fonte || 'DuckDuckGo')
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
  })
})
