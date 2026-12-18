import pb from '@/lib/pocketbase/client'

/**
 * Anexos de documento da conversa.
 *
 * O arquivo é enviado para /backend/v1/agent/anexo, que converte o documento em
 * Markdown NO SERVIDOR ($documents.toMarkdown) e grava em chat_attachments. O
 * navegador nunca lê o conteúdo do arquivo: conversor de PDF no cliente perde
 * tabela, embaralha coluna e devolve vazio em PDF digitalizado.
 *
 * O texto convertido fica guardado no anexo e é injetado na pergunta no envio —
 * o arquivo é lido uma vez, não a cada turno.
 */
export interface Attachment {
  id: string
  nome: string
  mime: string
  tamanho: number
  /** O documento era maior do que o conversor entregou: o fim está faltando. */
  truncado?: boolean
  caracteres?: number
  /** Primeiros caracteres do texto — só para a pessoa conferir o arquivo. */
  previa?: string
  /** Mensagem em que o anexo foi usado (vazio enquanto está só preso ao campo). */
  message_id?: string
}

/** 10 MB é o limite do conversor da plataforma. Recusar aqui evita o upload inútil. */
export const LIMITE_ANEXO_BYTES = 10 * 1024 * 1024

/** Extensões que o conversor lê. Recusar o resto na hora, com mensagem clara. */
const EXTENSOES_OK = [
  'pdf',
  'docx',
  'xlsx',
  'pptx',
  'doc',
  'xls',
  'ppt',
  'txt',
  'md',
  'csv',
  'odt',
  'ods',
  'odp',
  'rtf',
  'html',
  'htm',
  'json',
  'xml',
]

export function extensaoDe(nome: string): string {
  const partes = nome.toLowerCase().split('.')
  return partes.length > 1 ? partes[partes.length - 1] : ''
}

/** Devolve a mensagem do problema, ou null quando o arquivo pode ser enviado. */
export function validarArquivo(file: File): string | null {
  if (file.size > LIMITE_ANEXO_BYTES) {
    return `"${file.name}" tem ${formatarTamanho(file.size)} — o limite é 10 MB.`
  }
  const ext = extensaoDe(file.name)
  if (!ext || EXTENSOES_OK.indexOf(ext) < 0) {
    return `"${file.name}": formato não suportado. Envie PDF, DOCX, XLSX, PPTX, TXT ou CSV.`
  }
  return null
}

export function formatarTamanho(bytes: number): string {
  if (!bytes || bytes < 0) return '0 KB'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export interface UploadAttachmentInput {
  file: File
  /** Conversa aberta; vazio em conversa nova (o vínculo é feito depois). */
  conversationId?: string
  signal?: AbortSignal
}

/** Envia o arquivo e devolve o anexo já convertido pelo servidor. */
export async function uploadAttachment(input: UploadAttachmentInput): Promise<Attachment> {
  const form = new FormData()
  form.append('arquivo', input.file)
  if (input.conversationId) form.append('conversation_id', input.conversationId)

  const res = await fetch(`${import.meta.env.VITE_POCKETBASE_URL}/backend/v1/agent/anexo`, {
    method: 'POST',
    headers: { Authorization: pb.authStore.token },
    body: form,
    signal: input.signal,
  })

  const payload = (await res.json().catch(() => null)) as
    | (Attachment & { error?: string; message?: string })
    | null

  if (!res.ok || !payload || !payload.id) {
    const msg =
      (payload && (payload.message || payload.error)) ||
      'Não foi possível ler este arquivo. Tente outro formato.'
    throw new Error(msg)
  }

  return {
    id: payload.id,
    nome: payload.nome,
    mime: payload.mime,
    tamanho: payload.tamanho,
    truncado: payload.truncado,
    caracteres: payload.caracteres,
    previa: payload.previa,
  }
}

/** Liga os anexos enviados (antes da conversa existir) à conversa criada. */
export async function vincularAnexos(ids: string[], conversationId: string): Promise<void> {
  await Promise.all(
    ids.map((id) =>
      pb
        .collection('chat_attachments')
        .update(id, { conversation_id: conversationId })
        .catch(() => {
          // vínculo é conveniência: o anexo já foi usado na resposta
        }),
    ),
  )
}

/** Marca em quais mensagens os anexos foram usados (auditoria do histórico). */
export async function marcarAnexosNaMensagem(ids: string[], messageId: string): Promise<void> {
  await Promise.all(
    ids.map((id) =>
      pb
        .collection('chat_attachments')
        .update(id, { message_id: messageId })
        .catch(() => {}),
    ),
  )
}

/** Anexos já usados numa conversa, para o histórico mostrar o que foi enviado. */
export async function listAttachments(conversationId: string): Promise<Attachment[]> {
  const rows = await pb.collection('chat_attachments').getFullList({
    filter: `conversation_id = "${conversationId}"`,
    sort: 'created',
  })
  return rows.map((r) => ({
    id: r.id,
    nome: String(r.nome || 'documento'),
    mime: String(r.mime || ''),
    tamanho: Number(r.tamanho || 0),
    truncado: !!r.truncado,
    message_id: r.message_id ? String(r.message_id) : undefined,
  }))
}

/** Remove um anexo que ainda não foi enviado (desistência antes do envio). */
export async function descartarAnexo(id: string): Promise<void> {
  await pb
    .collection('chat_attachments')
    .delete(id)
    .catch(() => {})
}
