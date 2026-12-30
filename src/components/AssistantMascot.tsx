/**
 * ARQUIVO APOSENTADO (30/12).
 *
 * O popup do Liminha no canto da tela foi substituído: o dono pediu o boneco
 * DENTRO do chat, à esquerda das respostas do agente, com pose de pensando
 * enquanto o agente processa e joinha quando termina.
 *
 * Onde está agora:
 *   · `src/components/LiminhaAvatar.tsx` — o boneco com os dois estados
 *   · `src/components/ChatMessage.tsx`   — o usa ao lado de cada resposta
 *   · `src/lib/liminhaPensando.ts`        — pose pensativa
 *   · `src/lib/liminha.ts`                — pose de joinha
 *
 * Não há mais popup, balão de dicas nem avatar flutuante em nenhuma tela.
 * Este arquivo fica sem export para não haver dois componentes de Liminha no
 * projeto; apagar arquivo de hook/componente quebra o deploy, então ele é
 * esvaziado em vez de removido.
 */
export {}
