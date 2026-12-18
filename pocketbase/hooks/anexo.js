/// <reference path="../pb_data/types.d.ts" />
/**
 * Upload de documento para a conversa.
 *
 * POST /backend/v1/agent/anexo  (multipart/form-data)
 *   campo do arquivo: "arquivo"
 *   campos opcionais: conversation_id
 *
 * O QUE FAZ: recebe o arquivo, converte para Markdown no SERVIDOR com
 * $documents.toMarkdown (preserva títulos, listas e tabelas), grava o arquivo
 * e o texto em chat_attachments e devolve o id do anexo.
 *
 * POR QUE NO SERVIDOR: o modelo do agente é text-only e o guia do Skip é
 * explícito — nunca converter documento no navegador (perde tabela, embaralha
 * coluna, e um PDF digitalizado volta vazio). O conversor da plataforma é o
 * único caminho correto.
 *
 * POR QUE CONVERTER UMA VEZ SÓ: o Markdown fica gravado no anexo e é injetado
 * na pergunta no envio. Converter a cada turno gastaria tempo e tokens à toa.
 *
 * LIMITES: 10 MB (o mesmo do $documents). PDF digitalizado não tem camada de
 * texto — o conversor responde 422 dizendo que precisaria de OCR; a mensagem
 * é repassada como está, porque é a informação útil para a pessoa.
 */
routerAdd(
  'POST',
  '/backend/v1/agent/anexo',
  (e) => {
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Faça login para anexar um arquivo.')

    const files = e.findUploadedFiles('arquivo')
    if (!files || files.length === 0) {
      return e.badRequestError('Nenhum arquivo recebido.')
    }
    const file = files[0]

    const info = e.requestInfo()
    const corpo = info.body || {}
    const conversationId =
      typeof corpo.conversation_id === 'string' && corpo.conversation_id.length > 0
        ? corpo.conversation_id
        : ''

    const nome = String(file.originalName || file.name || 'arquivo')
    const tamanho = Number(file.size || 0)
    const mime = String(file.contentType || file.type || '')

    if (tamanho > 10485760) {
      return e.badRequestError('O arquivo passa de 10 MB. Envie um menor.')
    }

    // Converte no servidor. 422 = o documento é o problema (PDF digitalizado,
    // arquivo corrompido): a mensagem do conversor já diz o que houve.
    let convertido = null
    try {
      convertido = $documents.toMarkdown({ file: file })
    } catch (err) {
      const status = err && err.status ? err.status : 0
      if (status === 413) {
        return e.badRequestError('O arquivo passa do limite de 10 MB.')
      }
      if (status === 422) {
        return e.badRequestError(
          String((err && err.message) || 'Não foi possível ler este documento.'),
        )
      }
      $app.logger().error('anexo: falha ao converter', 'erro', String(err))
      return e.badRequestError(
        'Não consegui ler este arquivo. Envie PDF, DOCX, XLSX ou PPTX — e, se for PDF digitalizado (imagem), uma versão com texto selecionável.',
      )
    }

    const texto = String((convertido && convertido.markdown) || '').trim()
    if (!texto) {
      return e.badRequestError(
        'Este arquivo não tem texto que eu consiga ler. Se for um PDF digitalizado (imagem), preciso de uma versão com texto selecionável.',
      )
    }

    // A conversa, se veio, precisa ser de quem está enviando.
    let conversaOk = ''
    if (conversationId) {
      try {
        const conv = $app.findRecordById('chat_conversations', conversationId)
        if (String(conv.getString('user_id')) === String(userId)) conversaOk = conv.id
      } catch (errConv) {
        conversaOk = ''
      }
    }

    const col = $app.findCollectionByNameOrId('chat_attachments')
    const reg = new Record(col)
    reg.set('user_id', userId)
    if (conversaOk) reg.set('conversation_id', conversaOk)
    reg.set('nome', nome.slice(0, 255))
    reg.set('mime', mime.slice(0, 120))
    reg.set('tamanho', tamanho)
    reg.set('texto', texto)
    reg.set('truncado', !!(convertido && convertido.truncated))
    reg.set('arquivo', file)
    $app.save(reg)

    return e.json(200, {
      id: reg.id,
      nome: nome,
      mime: mime,
      tamanho: tamanho,
      truncado: !!(convertido && convertido.truncated),
      caracteres: texto.length,
      // Prévia curta só para a pessoa confirmar que o arquivo certo subiu.
      previa: texto.slice(0, 280),
    })
  },
  $apis.requireAuth(),
)
