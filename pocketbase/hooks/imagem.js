/// <reference path="../pb_data/types.d.ts" />
/**
 * Geração de imagem por IA.
 *
 * POST /backend/v1/agent/imagem  { "prompt": "..." }  → { markdown, url, id }
 *
 * Por que existe: o provedor de IA do Skip só faz texto, então a geração usa a
 * API de imagem contratada pelo dono. A chave fica em SECRET do backend
 * (OPENAI_API_KEY), nunca no repositório e nunca no navegador.
 *
 * Fluxo:
 * 1. valida o pedido e o tamanho do prompt;
 * 2. chama a API de imagem pedindo base64 (evita depender de um CDN externo e
 *    permite guardar o arquivo aqui);
 * 3. grava o registro em `imagens_geradas` com o arquivo;
 * 4. devolve o Markdown da imagem com a identificação de que foi criada por IA.
 *
 * A imagem é servida pelo próprio backend, por URL do campo `file`: não fica
 * pública e não expira como link de terceiro. O agente nunca vê o base64.
 *
 * O PocketBase executa callbacks em VM separado — toda a lógica fica dentro do
 * handler. Só JSON: corpo HTML grande derruba o processo.
 */
routerAdd(
  'POST',
  '/backend/v1/agent/imagem',
  (e) => {
    const body = e.requestInfo().body || {}
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Faça login para gerar imagens.')

    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
    if (!prompt) return e.badRequestError('Descreva a imagem que você quer gerar.')
    if (prompt.length > 1200)
      return e.badRequestError('Descrição muito longa (máx. 1200 caracteres).')

    // Barreira de conteúdo: não gerar retrato de pessoa real nem reprodução de
    // marca/logo — pedido enganoso é recusado antes de gastar a chamada.
    const chv = prompt
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
    const bloqueios = [
      'foto do rosto de',
      'retrato de pessoa real',
      'rosto de pessoa real',
      'logo da latam',
      'logo da wechsel',
      'logotipo da latam',
      'logotipo da wechsel',
      'documento falso',
      'nota fiscal falsa',
      'comprovante falso',
    ]
    for (let i = 0; i < bloqueios.length; i++) {
      if (chv.indexOf(bloqueios[i]) >= 0) {
        return e.json(400, {
          error:
            'Não gero imagem de pessoa real, de marca ou de documento falso. Posso criar uma ilustração genérica — me diga o tema.',
        })
      }
    }

    let chave = ''
    try {
      chave = String($secrets.get('OPENAI_API_KEY') || '')
    } catch (err) {
      chave = ''
    }
    if (!chave) {
      return e.json(503, { error: 'A geração de imagem não está configurada.' })
    }

    // Estilo padrão: ilustração limpa, sem texto — texto em imagem gerada sai
    // quase sempre errado e não serve para material técnico.
    const pedido =
      prompt + '. Ilustração limpa e profissional, sem texto, sem letras, sem logotipo, sem marca.'

    let resposta = null
    try {
      const res = $http.send({
        url: 'https://api.openai.com/v1/images/generations',
        method: 'POST',
        timeout: 90,
        headers: {
          Authorization: 'Bearer ' + chave,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-image-2',
          prompt: pedido,
          size: '1024x1024',
          n: 1,
        }),
      })
      if (res.statusCode !== 200) {
        let detalhe = ''
        try {
          detalhe = res.json && res.json.error ? String(res.json.error.message || '') : ''
        } catch (err) {
          detalhe = ''
        }
        $app
          .logger()
          .error('geracao de imagem falhou', 'status', res.statusCode, 'detalhe', detalhe)
        return e.json(502, {
          error: 'Não foi possível gerar a imagem agora. Tente novamente em instantes.',
        })
      }
      resposta = res.json
    } catch (err) {
      $app.logger().error('geracao de imagem: falha de transporte', 'erro', String(err))
      return e.json(502, { error: 'Não foi possível gerar a imagem agora. Tente novamente.' })
    }

    // A API devolve base64 em data[0].b64_json quando b64_json é o padrão do
    // modelo; se vier URL, baixamos os bytes.
    let bytes = null
    try {
      const primeiro = resposta && resposta.data && resposta.data[0] ? resposta.data[0] : null
      if (primeiro && primeiro.b64_json) {
        const bruto = atob(String(primeiro.b64_json))
        const arr = new Uint8Array(bruto.length)
        for (let i = 0; i < bruto.length; i++) arr[i] = bruto.charCodeAt(i)
        bytes = arr
      } else if (primeiro && primeiro.url) {
        const arq = $filesystem.fileFromURL(String(primeiro.url), 60)
        bytes = arq && arq.bytes ? arq.bytes : null
      }
    } catch (err) {
      $app.logger().error('geracao de imagem: falha ao ler o resultado', 'erro', String(err))
      bytes = null
    }

    if (!bytes || bytes.length === 0) {
      return e.json(502, { error: 'A imagem foi gerada mas não pôde ser lida. Tente novamente.' })
    }

    let recordId = ''
    let nomeArquivo = ''
    try {
      const colecao = e.app.findCollectionByNameOrId('imagens_geradas')
      const registro = new Record(colecao)
      registro.set('user_id', userId)
      registro.set('prompt', prompt.slice(0, 2000))
      registro.set('modelo', 'gpt-image-2')
      registro.set('arquivo', $filesystem.fileFromBytes(bytes, 'imagem-' + Date.now() + '.png'))
      e.app.save(registro)
      recordId = registro.id
      nomeArquivo = registro.getString('arquivo')
    } catch (err) {
      $app.logger().error('geracao de imagem: falha ao guardar', 'erro', String(err))
      return e.json(500, { error: 'A imagem foi gerada mas não pôde ser guardada.' })
    }

    const base = 'https://' + (e.requestInfo().host || '')
    const url =
      base + '/api/files/imagens_geradas/' + recordId + '/' + encodeURIComponent(nomeArquivo)

    const markdown =
      '![' +
      prompt.replace(/[\[\]]/g, '').slice(0, 90) +
      '](' +
      url +
      ')' +
      '\n  *Imagem criada por IA (gpt-image-2) a partir da descrição do usuário, em ' +
      new Date().toISOString().slice(0, 10) +
      '.*'

    return e.json(200, { id: recordId, url: url, markdown: markdown })
  },
  $apis.requireAuth(),
)
