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
 * dentro do handler (nada no escopo de topo).
 */
routerAdd('GET', '/backend/v1/_web', (e) => {
  const UA =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36'
  const LIMITE = 2600

  const q = e.requestInfo().query?.q || 'o que é facilities'

  const limpar = function (s) {
    return String(s || '')
      .replace(/\\s+/g, ' ')
      .trim()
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

  const wikiBuscar = function (idioma, termo, limite) {
    const url =
      'https://' +
      idioma +
      '.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=' +
      (limite || 2) +
      '&srsearch=' +
      encodeURIComponent(termo)
    const j = buscarJson(url, 10)
    if (!j || !j.query || !j.query.search) return []
    const saida = []
    for (let i = 0; i < j.query.search.length; i++) saida.push(j.query.search[i].title)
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

  const termo = limpar(q).slice(0, 220)
  const blocos = []
  let total = 0

  const adicionar = function (rotulo, texto, fonte) {
    const t = limpar(texto)
    if (!t || t.length < 40) return
    const espaco = LIMITE - total
    if (espaco < 120) return
    const trecho = t.length > espaco - 60 ? t.slice(0, espaco - 60).trim() + '…' : t
    blocos.push('- ' + rotulo + (fonte ? ' (' + fonte + ')' : '') + ': ' + trecho)
    total += trecho.length + rotulo.length + 8
  }

  const titulosPt = wikiBuscar('pt', termo, 2)
  if (titulosPt.length > 0) {
    const extratosPt = wikiExtratos('pt', titulosPt.slice(0, 1))
    for (let i = 0; i < extratosPt.length; i++) {
      adicionar(extratosPt[i].titulo, extratosPt[i].texto, 'Wikipédia')
    }
  }

  const d = ddg(termo)
  if (d) adicionar(d.titulo, d.texto, d.fonte || 'DuckDuckGo')

  if (blocos.length === 0) {
    const titulosEn = wikiBuscar('en', termo, 2)
    if (titulosEn.length > 0) {
      const extratosEn = wikiExtratos('en', titulosEn.slice(0, 1))
      for (let i = 0; i < extratosEn.length; i++) {
        adicionar(extratosEn[i].titulo, extratosEn[i].texto, 'Wikipédia (en)')
      }
    }
  }

  const contexto =
    blocos.length === 0
      ? ''
      : 'CONTEXTO COMPLEMENTAR DA WEB (informação pública, obtida agora; use apenas se ajudar):\n' +
        blocos.join('\n') +
        '\nFIM DO CONTEXTO DA WEB.'

  return e.json(200, { pergunta: q, tamanho: contexto.length, contexto: contexto })
})
