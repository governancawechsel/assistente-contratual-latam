/// <reference path="../pb_data/types.d.ts" />
/**
 * Busca na web para o assistente contratual.
 *
 * O agente hospedado do Skip não tem ferramenta de busca: suas "tools" só
 * apontam para coleções do banco. Então a busca acontece aqui, no hook, e o
 * resultado entra como contexto complementar na mensagem enviada ao agente.
 *
 * Hierarquia: o CONTRATO continua sendo a referência oficial da relação
 * Wechsel × LATAM. A web serve ao que é genérico — o que é facilities, o que é
 * manutenção predial, o que é um aeroporto, normas, conceitos técnicos.
 *
 * Só APIs JSON: corpo HTML grande derruba o processo do backend ao decodificar.
 */

const UA_WEB =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36'

const LIMITE_CONTEXTO = 2600

function buscarJson(url, timeoutSeg) {
  try {
    const res = $http.send({
      url: url,
      method: 'GET',
      timeout: timeoutSeg || 10,
      headers: {
        'User-Agent': UA_WEB,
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

// Busca títulos na Wikipédia do idioma indicado.
function wikiBuscar(idioma, termo, limite) {
  const url =
    'https://' +
    idioma +
    '.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=' +
    (limite || 3) +
    '&srsearch=' +
    encodeURIComponent(termo)
  const j = buscarJson(url, 10)
  if (!j || !j.query || !j.query.search) return []
  const saida = []
  for (let i = 0; i < j.query.search.length; i++) {
    saida.push(j.query.search[i].title)
  }
  return saida
}

// Extratos (texto puro, só a introdução) dos títulos indicados.
function wikiExtratos(idioma, titulos) {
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
    if (!p || !p.extract) continue
    saida.push({ titulo: p.title, texto: p.extract })
  }
  return saida
}

function ddgInstant(termo) {
  const url =
    'https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1&q=' +
    encodeURIComponent(termo)
  const j = buscarJson(url, 10)
  if (!j) return null
  const texto = (j.AbstractText || '') + ''
  if (!texto) return null
  return { titulo: j.Heading || termo, texto: texto, fonte: j.AbstractSource || '' }
}

function limpar(s) {
  return (s || '').replace(/\s+/g, ' ').trim()
}

/**
 * Monta o bloco de contexto web para uma pergunta.
 * Devolve string vazia quando não encontrou nada utilizável.
 */
function montarContextoWeb(pergunta) {
  if (!pergunta || pergunta.length < 4) return ''

  const termo = limpar(pergunta).slice(0, 220)
  const blocos = []
  let total = 0

  function adicionar(rotulo, texto, fonte) {
    const t = limpar(texto)
    if (!t || t.length < 40) return
    const espaco = LIMITE_CONTEXTO - total
    if (espaco < 120) return
    const trecho = t.length > espaco - 60 ? t.slice(0, espaco - 60).trim() + '…' : t
    blocos.push('- ' + rotulo + (fonte ? ' (' + fonte + ')' : '') + ': ' + trecho)
    total += trecho.length + rotulo.length + 8
  }

  // 1) Wikipédia em português
  const titulosPt = wikiBuscar('pt', termo, 2)
  if (titulosPt.length > 0) {
    const extratosPt = wikiExtratos('pt', titulosPt.slice(0, 1))
    for (let i = 0; i < extratosPt.length; i++) {
      adicionar(extratosPt[i].titulo, extratosPt[i].texto, 'Wikipédia')
    }
  }

  // 2) DuckDuckGo instant answer (definição curta)
  const ddg = ddgInstant(termo)
  if (ddg) adicionar(ddg.titulo, ddg.texto, ddg.fonte || 'DuckDuckGo')

  // 3) Wikipédia em inglês, se o português não rendeu
  if (blocos.length === 0) {
    const titulosEn = wikiBuscar('en', termo, 2)
    if (titulosEn.length > 0) {
      const extratosEn = wikiExtratos('en', titulosEn.slice(0, 1))
      for (let i = 0; i < extratosEn.length; i++) {
        adicionar(extratosEn[i].titulo, extratosEn[i].texto, 'Wikipédia (en)')
      }
    }
  }

  if (blocos.length === 0) return ''

  return (
    'CONTEXTO COMPLEMENTAR DA WEB (informação pública, obtida agora; use apenas se ajudar):\n' +
    blocos.join('\n') +
    '\nFIM DO CONTEXTO DA WEB.'
  )
}

// Rota de teste: devolve o contexto que seria injetado.
routerAdd('GET', '/backend/v1/_web', (e) => {
  const q = e.requestInfo().query?.q || 'o que é facilities'
  const ctx = montarContextoWeb(q)
  return e.json(200, { pergunta: q, tamanho: ctx.length, contexto: ctx })
})
