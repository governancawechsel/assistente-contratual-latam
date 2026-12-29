import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'

/**
 * Temas salvos pelo usuário na barra lateral.
 *
 * O tema é um ATALHO: guarda um título e a orientação que vai pré-preenchida no
 * campo de mensagem. Clicar nele abre uma consulta nova com esse texto pronto —
 * não altera o prompt do agente nem vira memória do sistema.
 *
 * Cada usuário só enxerga os próprios temas (RLS em chat_temas).
 */
export interface Tema extends RecordModel {
  titulo: string
  orientacao: string
}

/** Temas que existiam fixos no código, oferecidos como sugestão na primeira vez. */
export const TEMAS_SUGERIDOS = [
  {
    titulo: 'Escopo e SLA',
    orientacao: 'Quais são os serviços previstos no escopo e os prazos de SLA por prioridade?',
  },
  {
    titulo: 'PMOC e rondas',
    orientacao:
      'Como funcionam o PMOC e as rondas: periodicidades e o que é verificado em cada uma?',
  },
  {
    titulo: 'Desempenho do contrato',
    orientacao:
      'Como estão os indicadores do contrato hoje — o que está dentro da meta e o que precisa de atenção?',
  },
]

export async function listTemas(userId: string): Promise<Tema[]> {
  return pb.collection('chat_temas').getFullList<Tema>({
    filter: `user_id = "${userId}"`,
    sort: 'created',
  })
}

export async function createTema(
  userId: string,
  titulo: string,
  orientacao: string,
): Promise<Tema> {
  return pb.collection('chat_temas').create<Tema>({ user_id: userId, titulo, orientacao })
}

export async function updateTema(
  id: string,
  patch: { titulo?: string; orientacao?: string },
): Promise<Tema> {
  return pb.collection('chat_temas').update<Tema>(id, patch)
}

export async function deleteTema(id: string): Promise<void> {
  await pb.collection('chat_temas').delete(id)
}
