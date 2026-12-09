import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'
import { displayableMessages, streamAgentChat } from '@/lib/skipAi'
import type { DisplayMessage } from '@/lib/skipAi'

/**
 * Conversas e mensagens do assistente contratual, persistidas no PocketBase
 * (chat_conversations / chat_messages) e pertencentes ao usuário logado
 * (user_id = @request.auth.id, do espelho criado em services/identity).
 */
export interface Conversation extends RecordModel {
  title: string
  last_message_at: string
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

export async function listMessages(conversationId: string): Promise<DisplayMessage[]> {
  const rows = await pb.collection('chat_messages').getFullList({
    filter: `conversation_id = "${conversationId}"`,
    sort: 'seq',
  })
  return rows.map((r) => ({
    id: r.id,
    role: (r.role === 'user' ? 'user' : 'assistant') as DisplayMessage['role'],
    content: r.content,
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

/** Mantém a conversa no topo do histórico e, se for nova, aplica o título. */
export async function touchConversation(conversation: Conversation, title?: string) {
  const patch: Record<string, unknown> = { last_message_at: new Date().toISOString() }
  if (title) patch.title = title
  await pb.collection('chat_conversations').update(conversation.id, patch)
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

export interface SendAgentMessageInput {
  message: string
  /** Conversa aberta no momento; null = nova conversa. */
  conversation: Conversation | null
  /** id do usuário no PocketBase (dono da conversa). */
  pbUserId: string
  onChunk: (deltaText: string, accumulatedText: string) => void
  signal?: AbortSignal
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
 *  3. chama o agente nativo via /backend/v1/agent/chat (SSE) e faz streaming;
 *  4. persiste a resposta e atualiza a conversa (last_message_at).
 */
export async function sendAgentMessage(
  input: SendAgentMessageInput,
): Promise<SendAgentMessageResult> {
  let conversation = input.conversation
  let nextSeq = 0

  if (!conversation) {
    conversation = await createConversation(input.pbUserId, input.message)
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

  await appendMessage(conversation.id, 'user', input.message, nextSeq + 1)
  await touchConversation(conversation, conversation.title || deriveTitle(input.message))

  // Turnos anteriores (visual + persistidos) servem de contexto ao agente.
  const history = await listMessages(conversation.id)
  const context = history
    .filter((m) => m.id)
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content }))

  let assistantContent = ''
  const res = await fetch(`${import.meta.env.VITE_POCKETBASE_URL}/backend/v1/agent/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: pb.authStore.token,
    },
    body: JSON.stringify({ message: input.message, conversation_id: conversation.id }),
    signal: input.signal,
  })

  const result = await streamAgentChat(res, {
    onChunk: (delta, acc) => {
      assistantContent = acc
      input.onChunk(delta, acc)
    },
    signal: input.signal,
  })

  assistantContent = result.content || assistantContent

  await appendMessage(conversation.id, 'assistant', assistantContent, nextSeq + 2)
  await touchConversation(conversation)

  return {
    conversation,
    assistantContent,
    userSeq: nextSeq + 1,
    assistantSeq: nextSeq + 2,
  }
}

export { displayableMessages }
