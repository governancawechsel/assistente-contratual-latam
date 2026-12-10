/// <reference path="../pb_data/types.d.ts" />
/**
 * Endpoints do assistente contratual (agente nativo Skip Cloud).
 *
 * POST /backend/v1/agent/chat         — chat em streaming (SSE)
 * GET  /backend/v1/agent/conversations — conversas do usuário (para a sidebar)
 * GET  /backend/v1/agent/webcheck      — diagnóstico da busca web (admin/owner)
 *
 * O agente persiste o turno (mensagem do usuário + resposta) nas tabelas
 * internas de conversa do runtime de agentes (escopadas por user_id real do
 * auth do PocketBase); o frontend mantém o espelho em chat_conversations /
 * chat_messages, consultável via SDK pelas regras de acesso das coleções.
 *
 * BUSCA NA WEB: o agente do Skip não tem ferramenta de busca (as "tools" só
 * apontam para coleções do banco). Quando a pergunta parece ser sobre um
 * conceito geral — facilities, manutenção predial, aeroporto, norma técnica —
 * este hook consulta fontes públicas e anexa o resultado como CONTEXTO
 * COMPLEMENTAR, logo antes da pergunta. O contrato continua sendo a referência
 * oficial da relação Wechsel × LATAM: o prompt do agente manda prevalecer o
 * contrato e dizer quando o dado é da web.
 *
 * Só APIs JSON: corpo HTML grande derruba o processo do backend ao decodificar.
 * Toda a lógica fica dentro do handler — o PocketBase executa callbacks em VM
 * separado e não enxerga declarações de topo de arquivo.
 */
routerAdd(
  'POST',
  '/backend/v1/agent/chat',
  (e) => {
    const body = e.requestInfo().body || {}
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Faça login para conversar com o assistente.')

    const message = typeof body.message === 'string' ? body.message.trim() : ''
    if (!message) return e.badRequestError('A mensagem não pode ficar vazia.')
    if (message.length > 8000)
      return e.badRequestError('Mensagem muito longa (máx. 8000 caracteres).')

    const conversationId =
      typeof body.conversation_id === 'string' && body.conversation_id.length > 0
        ? body.conversation_id
        : null

    // ---- busca na web (best-effort: qualquer falha é ignorada) ----
    let perguntaEnviada = message
    try {
      const UA =
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36'
      const LIMITE = 2400

      // Normaliza só para comparar; o texto exibido preserva acentos.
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

      const buscarJson = function (url, seg) {
        try {
          const res = $http.send({
            url: url,
            method: 'GET',
            timeout: seg || 8,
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

      // Só busca quando a pergunta tem cara de consulta sobre um conceito.
      // Saudação, pedido de resumo de contrato e perguntas muito curtas ficam fora.
      const chv = chave(message)
      const saudacao =
        /^(oi|ola|bom dia|boa tarde|boa noite|obrigado|obrigada|valeu|ok|beleza|tudo bem)\b/.test(
          chv,
        )
      const sobreContrato =
        chv.indexOf('contrato') >= 0 ||
        chv.indexOf('anexo') >= 0 ||
        chv.indexOf('sla') >= 0 ||
        chv.indexOf('wechsel') >= 0 ||
        chv.indexOf('latam') >= 0

      const perguntarWeb = !saudacao && message.length >= 8

      if (perguntarWeb) {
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
          quantas: 1,
          quantos: 1,
          onde: 1,
          quando: 1,
          porque: 1,
          sobre: 1,
        }

        const palavras = []
        const partes = chave(message).split(' ')
        for (let i = 0; i < partes.length; i++) {
          const p = partes[i]
          if (p.length >= 3 && !VAZIAS[p] && p.length <= 24) palavras.push(p)
          if (palavras.length >= 8) break
        }

        // Termo de busca: as palavras úteis da pergunta (melhor que a frase toda).
        const termo = palavras.length > 0 ? palavras.join(' ') : limpar(message).slice(0, 120)

        const wikiBuscar = function (idioma, busca, limite) {
          const url =
            'https://' +
            idioma +
            '.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=' +
            (limite || 5) +
            '&srsearch=' +
            encodeURIComponent(busca)
          const j = buscarJson(url, 8)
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
          const j = buscarJson(url, 10)
          if (!j || !j.query || !j.query.pages) return []
          const saida = []
          const chaves = Object.keys(j.query.pages)
          for (let i = 0; i < chaves.length; i++) {
            const p = j.query.pages[chaves[i]]
            if (p && p.extract) saida.push({ titulo: p.title, texto: p.extract })
          }
          return saida
        }

        let achados = wikiBuscar('pt', termo, 5)
        let idioma = 'pt'
        let melhor = achados.length > 0 ? achados[0].score : 0

        if (melhor === 0 || achados.length === 0) {
          const en = wikiBuscar('en', termo, 5)
          if (en.length > 0 && en[0].score >= melhor) {
            achados = en
            idioma = 'en'
            melhor = en[0].score
          }
        }

        // Exige casamento forte; melhor não citar do que citar errado.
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

        // Numa pergunta que NÃO é sobre o contrato, a definição curta do
        // DuckDuckGo ainda pode ajudar quando a Wikipédia não rendeu.
        if (blocos.length === 0 && !sobreContrato) {
          const urlDdg =
            'https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1&q=' +
            encodeURIComponent(termo)
          const jd = buscarJson(urlDdg, 8)
          if (jd && jd.AbstractText) {
            adicionar(jd.Heading || termo, jd.AbstractText, jd.AbstractSource || 'DuckDuckGo')
          }
        }

        if (blocos.length > 0) {
          perguntaEnviada =
            message +
            '\n\n---\n' +
            'CONTEXTO COMPLEMENTAR DA WEB (informação pública, obtida agora, fora do contrato). ' +
            'Use apenas se ajudar a responder. Se o assunto for o contrato Wechsel × LATAM, o contrato prevalece sobre isto. ' +
            'Se usar, deixe claro que essa parte veio de fonte pública, não do contrato:\n' +
            blocos.join('\n')
        }
      }
    } catch (errWeb) {
      // Falha na busca nunca impede a resposta: segue só com o contrato.
      perguntaEnviada = message
    }

    try {
      const conv = $ai.agent('assistente-contratual').getOrCreateConversation({
        user_id: userId,
        id: conversationId,
      })

      const iter = $ai.agent('assistente-contratual').chat({
        user_id: userId,
        conversation_id: conv.id,
        message: perguntaEnviada,
        stream: true,
      })

      e.response.header().set('Content-Type', 'text/event-stream')
      e.response.header().set('Cache-Control', 'no-cache')
      e.response.header().set('X-Conversation-Id', conv.id)
      $response.stream(e, iter)
    } catch (err) {
      if (err instanceof SkipAiConfigError) {
        return e.json(503, { error: 'Assistente temporariamente indisponível.' })
      }
      if (err instanceof SkipAiAgentsError) {
        const status = err.status || 500
        return e.json(status, { error: status >= 500 ? 'Falha no assistente.' : err.message })
      }
      if (err instanceof SkipAiError) {
        const status = err.status || 502
        return e.json(status, {
          error: status >= 500 ? 'Assistente temporariamente indisponível.' : err.message,
        })
      }
      throw err
    }
  },
  $apis.requireAuth(),
)

routerAdd(
  'GET',
  '/backend/v1/agent/conversations',
  (e) => {
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Faça login para ver seu histórico.')
    const limitRaw = parseInt(e.requestInfo().query?.limit || '50', 10)
    const limit = Math.min(Math.max(Number.isNaN(limitRaw) ? 50 : limitRaw, 1), 100)
    return e.json(
      200,
      $ai.agent('assistente-contratual').listConversations({ user_id: userId, limit }),
    )
  },
  $apis.requireAuth(),
)
