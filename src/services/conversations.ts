import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'
import { streamAgentChat } from '@/lib/skipAi'
import type { DisplayMessage } from '@/lib/skipAi'
import { stripCitations } from '@/lib/citations'

/**
 * Conversas e mensagens do assistente contratual, persistidas no PocketBase
 * (chat_conversations / chat_messages) e pertencentes ao usuário logado
 * (user_id = @request.auth.id, do espelho criado em services/identity).
 *
 * Importante: o id DESSA coleção NÃO é o id de conversa do agente. O runtime
 * de agentes ($ai.agents) tem suas próprias tabelas internas — o id real da
 * conversa lá vem no header `X-Conversation-Id` e no evento `done` do stream
 * e é espelhado aqui em `agent_conversation_id`. Enviar o id do espelho como
 * conversation_id do agente falha com "conversation not found".
 */
export interface Conversation extends RecordModel {
  title: string
  last_message_at: string
  /** Id da conversa no runtime do agente (nativo Skip Cloud). Vazio = nunca conversou. */
  agent_conversation_id?: string
  /** Conversa marcada com a estrela: aparece na seção "Favoritas" da barra lateral. */
  favorited?: boolean
}

export interface ChatMessageRow extends RecordModel {
  conversation_id: string
  role: 'user' | 'assistant'
  content: string
  seq: number
}

/** Título derivado da primeira mensagem do usuário (limite de 60 chars). */
export function deriveTitle(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return 'Nova conversa'
  return clean.length > 60 ? `${clean.slice(0, 60).trimEnd()}…` : clean
}

export async function listConversations(userId: string): Promise<Conversation[]> {
  return pb.collection('chat_conversations').getFullList({
    filter: `user_id = "${userId}"`,
    sort: '-updated',
  })
}

/**
 * Marca ou desmarca a conversa como favorita.
 * Devolve o registro atualizado para a tela refletir o estado real do banco.
 */
export async function setConversationFavorited(
  conversationId: string,
  favorited: boolean,
): Promise<Conversation> {
  return pb.collection('chat_conversations').update<Conversation>(conversationId, { favorited })
}

export async function listMessages(conversationId: string): Promise<DisplayMessage[]> {
  const rows = await pb.collection('chat_messages').getFullList({
    filter: `conversation_id = "${conversationId}"`,
    sort: 'seq',
  })
  return rows.map((r) => ({
    id: r.id,
    role: (r.role === 'user' ? 'user' : 'assistant') as DisplayMessage['role'],
    // Mensagens antigas podem ter sido gravadas com referências [1], [2]: limpa ao ler.
    content: r.role === 'user' ? r.content : stripCitations(r.content),
    created: r.created,
  }))
}

/** Cria a conversa com o título derivado da primeira mensagem do usuário. */
export async function createConversation(
  userId: string,
  firstUserMessage: string,
): Promise<Conversation> {
  return pb.collection('chat_conversations').create({
    user_id: userId,
    title: deriveTitle(firstUserMessage),
    last_message_at: new Date().toISOString(),
  })
}

/**
 * Mantém a conversa no topo do histórico e, se for nova, aplica o título.
 * `agentConversationId` precisa entrar no MESMO update: sem gravar o id do
 * runtime do agente, o turno seguinte abre uma thread nova e o backend recusa
 * com "conversation not found" — a resposta não chega e o anexo fica órfão.
 */
export async function touchConversation(
  conversation: Conversation,
  title?: string,
  agentConversationId?: string,
) {
  const patch: Record<string, unknown> = { last_message_at: new Date().toISOString() }
  if (title) patch.title = title
  if (agentConversationId && agentConversationId !== conversation.agent_conversation_id) {
    patch.agent_conversation_id = agentConversationId
  }
  const updated = await pb
    .collection('chat_conversations')
    .update<Conversation>(conversation.id, patch)
  return updated
}

export async function appendMessage(
  conversationId: string,
  role: 'user' | 'assistant',
  content: string,
  seq: number,
): Promise<ChatMessageRow> {
  return pb
    .collection('chat_messages')
    .create({ conversation_id: conversationId, role, content, seq })
}

/**
 * Chamada ao agente nativo em streaming. Na primeira vez NÃO envia conversation_id
 * (o runtime gera o id real); depois envia o agent_conversation_id salvo.
 */
async function runAgentTurn(
  message: string,
  agentConversationId: string | null,
  signal: AbortSignal | undefined,
  onChunk: (deltaText: string, accumulatedText: string) => void,
  attachmentIds?: string[],
): Promise<{ content: string; resolvedAgentId: string }> {
  let assistantContent = ''
  const res = await fetch(`${import.meta.env.VITE_POCKETBASE_URL}/backend/v1/agent/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: pb.authStore.token,
    },
    body: JSON.stringify({
      message,
      conversation_id: agentConversationId,
      // Ids de chat_attachments: o hook troca cada um pelo texto já convertido.
      attachment_ids: attachmentIds && attachmentIds.length > 0 ? attachmentIds : undefined,
    }),
    signal,
  })

  const result = await streamAgentChat(res, {
    onChunk: (delta, acc) => {
      assistantContent = acc
      onChunk(delta, acc)
    },
    signal,
  })

  const content = stripCitations(result.content || assistantContent)
  // O id real da conversa do agente chega no done (result.conversation_id) e
  // também no header X-Conversation-Id.
  const resolvedAgentId =
    result.conversation_id || res.headers.get('X-Conversation-Id') || agentConversationId || ''
  return { content, resolvedAgentId }
}

export interface SendAgentMessageInput {
  message: string
  /** Conversa aberta no momento; null = nova conversa. */
  conversation: Conversation | null
  /** id do usuário no PocketBase (dono da conversa). */
  pbUserId: string
  onChunk: (deltaText: string, accumulatedText: string) => void
  signal?: AbortSignal
  /** Ids de chat_attachments já convertidos no upload, enviados nesta mensagem. */
  attachmentIds?: string[]
}

export interface SendAgentMessageResult {
  conversation: Conversation
  assistantContent: string
  userSeq: number
  assistantSeq: number
}

/**
 * Fluxo completo de um turno:
 *  1. cria a conversa se não existir (título = primeira mensagem do usuário);
 *  2. persiste a mensagem do usuário;
 *  3. chama o agente nativo via /backend/v1/agent/chat (SSE);
 *  4. persiste a resposta e atualiza a conversa (last_message_at, agent id).
 */
export async function sendAgentMessage(
  input: SendAgentMessageInput,
): Promise<SendAgentMessageResult> {
  let conversation = input.conversation
  let nextSeq = 0

  if (!conversation) {
    // Mensagem só com anexo (sem texto) precisa de um título legível.
    const titulo =
      input.message ||
      (input.attachmentIds && input.attachmentIds.length > 0 ? 'Documento anexado' : '')
    conversation = await createConversation(input.pbUserId, titulo)
    nextSeq = 0
  } else {
    const existing = await pb.collection('chat_messages').getFullList({
      filter: `conversation_id = "${conversation.id}"`,
      sort: '-seq',
      fields: 'seq',
      perPage: 1,
    })
    nextSeq = existing.length > 0 ? Number(existing[0].seq) : 0
  }

  const msgUsuario = await appendMessage(conversation.id, 'user', input.message, nextSeq + 1)
  await touchConversation(conversation, conversation.title || deriveTitle(input.message))

  // O anexo passa a pertencer à conversa e à mensagem do usuário. Fica aqui,
  // e não na tela, porque a tela pode desmontar (navegação para /chat/:id) antes
  // do vínculo rodar — foi assim que o cartão do anexo deixou de aparecer.
  if (input.attachmentIds && input.attachmentIds.length > 0) {
    await Promise.all(
      input.attachmentIds.map((id) =>
        pb
          .collection('chat_attachments')
          .update(id, { conversation_id: conversation!.id, message_id: msgUsuario.id })
          .catch(() => {}),
      ),
    )
  }

  // O id que vai pro agente é o DELE (agent_conversation_id), nunca o do espelho.
  const agentConversationId = conversation.agent_conversation_id || null
  const { content: assistantContent, resolvedAgentId } = await runAgentTurn(
    input.message,
    agentConversationId,
    input.signal,
    input.onChunk,
    input.attachmentIds,
  )

  if (resolvedAgentId && resolvedAgentId !== conversation.agent_conversation_id) {
    const updated = await touchConversation(conversation, undefined, resolvedAgentId)
    conversation = { ...updated, agent_conversation_id: resolvedAgentId }
  }

  await appendMessage(conversation.id, 'assistant', assistantContent, nextSeq + 2)
  await touchConversation(conversation)

  return {
    conversation,
    assistantContent,
    userSeq: nextSeq + 1,
    assistantSeq: nextSeq + 2,
  }
}

export interface EditLastUserMessageInput {
  /** Conversa persistida cujo último prompt do usuário será editado. */
  conversation: Conversation
  /** Novo texto do último prompt do usuário. */
  newText: string
  onChunk: (deltaText: string, accumulatedText: string) => void
  signal?: AbortSignal
}

export interface EditLastUserMessageResult {
  conversation: Conversation
  assistantContent: string
}

/**
 * Edita o ÚLTIMO prompt do usuário e regenera a resposta do agente:
 *  1. chama o agente com o novo texto (mesma thread: agent_conversation_id);
 *  2. só se a resposta chegou, atualiza a mensagem do usuário, apaga as
 *     mensagens posteriores a ela (resposta antiga) e grava a nova resposta.
 * Se o agente falhar, nada é alterado no banco.
 */
export async function editLastUserMessage(
  input: EditLastUserMessageInput,
): Promise<EditLastUserMessageResult> {
  const { conversation } = input
  const rows = await pb.collection('chat_messages').getFullList<ChatMessageRow>({
    filter: `conversation_id = "${conversation.id}"`,
    sort: 'seq',
  })

  let lastUser: ChatMessageRow | undefined
  for (const row of rows) {
    if (row.role === 'user') lastUser = row
  }
  if (!lastUser) throw new Error('Não há mensagem sua para editar.')
  const userSeq = Number(lastUser.seq)

  const { content: assistantContent, resolvedAgentId } = await runAgentTurn(
    input.newText,
    conversation.agent_conversation_id || null,
    input.signal,
    input.onChunk,
  )

  await pb.collection('chat_messages').update(lastUser.id, { content: input.newText })
  // assistantContent já chega sem referências (runAgentTurn), então é persistido limpo.
  const stale = rows.filter((row) => Number(row.seq) > userSeq)
  await Promise.all(stale.map((row) => pb.collection('chat_messages').delete(row.id)))
  await appendMessage(conversation.id, 'assistant', assistantContent, userSeq + 1)

  let updated = await touchConversation(conversation, undefined, resolvedAgentId || undefined)
  if (resolvedAgentId && resolvedAgentId !== conversation.agent_conversation_id) {
    updated = { ...updated, agent_conversation_id: resolvedAgentId }
  }

  return { conversation: updated, assistantContent }
}
