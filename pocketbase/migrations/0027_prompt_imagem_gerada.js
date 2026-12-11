/// <reference path="../pb_data/types.d.ts" />
/**
 * Seção 13.2 — imagens geradas pelo sistema.
 *
 * Antes esta seção dizia que a interface não gerava imagem (verdade enquanto o
 * provedor de IA do Skip, que só faz texto, era o único caminho). Agora existe
 * geração: quando a pessoa pede ("gere uma imagem de..."), o hook agent.js
 * chama a API de imagem (chave no secret OPENAI_API_KEY), guarda o arquivo na
 * coleção imagens_geradas e injeta na mensagem o bloco "IMAGEM GERADA".
 *
 * Aqui o agente aprende a:
 * - apresentar a imagem quando o bloco vier, copiando o Markdown;
 * - manter a identificação de que foi criada por IA;
 * - dizer com franqueza quando não vier, em vez de prometer;
 * - recusar pedido que reproduza pessoa real, marca ou logo de forma enganosa.
 *
 * IMPORTANTE — por que este arquivo NÃO usa $ai.agents.define:
 * o define sobrescreve o prompt E, na prática, substitui a lista de fontes de
 * memória quando memory é omitido (aconteceu em 0020). Aqui o registro do
 * agente é carregado, só o campo do prompt muda, e a memória fica intocada —
 * hoje são 17 fontes, incluindo os 7 PDFs que o dono subiu.
 */
const TRECHO_ANTIGO = [
  '13.2. IMAGENS GERADAS',
  'Se a pessoa pedir para você criar uma imagem (desenho, diagrama, ilustração), explique com franqueza que nesta interface você não gera imagens e não consegue desenhá-las.',
  'Ofereça o que resolve de fato, sem prometer o que não pode entregar:',
  '- descrever em texto o que a imagem mostraria;',
  '- montar um esquema em texto, tabela ou lista estruturada;',
  '- buscar uma foto ou figura de fonte pública com licença livre, quando existir;',
  '- orientar como pedir a imagem a quem produz material gráfico.',
  'Nunca finja ter gerado uma imagem, e nunca descreva uma imagem inexistente como se ela existisse.',
].join('\n')

const TRECHO_NOVO = [
  '13.2. IMAGENS GERADAS PELO SISTEMA',
  'O sistema consegue gerar imagens e entrega o resultado no bloco "IMAGEM GERADA". Você NÃO desenha nem gera nada: quem gera é o sistema, a partir do pedido da pessoa.',
  '- Quando vier o bloco "IMAGEM GERADA", apresente a imagem em uma frase curta e copie o Markdown exatamente como recebeu. A imagem gerada é identificada como criada por IA — não apague essa identificação.',
  '- Se o bloco não vier, ou vier dizendo que está indisponível, diga com franqueza que não foi possível gerar a imagem naquele momento. Se a razão for falta de créditos, diga isso com essas palavras e ofereça uma foto real de fonte livre.',
  '- Ofereça as alternativas que funcionam: descrever em texto o que a imagem mostraria, montar um esquema em texto ou tabela, ou buscar uma foto real com licença livre.',
  '- Nunca finja ter desenhado algo, e nunca descreva uma imagem inexistente como se existisse.',
  '- Não gere (nem prometa gerar) imagem que reproduza pessoa real identificável, marca ou logo de terceiro, ou documento falso: explique a limitação e ofereça uma ilustração genérica do tema.',
].join('\n')

migrate(
  (app) => {
    const agent = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
    if (!agent) throw new Error('agente assistente-contratual nao encontrado')

    const atual = agent.getString('system_prompt') || ''
    if (!atual) throw new Error('prompt vazio')

    let novo = ''
    if (atual.indexOf('13.2. IMAGENS GERADAS PELO SISTEMA') >= 0) {
      // Já aplicado: nada a fazer (migration idempotente).
      return
    }
    if (atual.indexOf(TRECHO_ANTIGO) >= 0) {
      novo = atual.replace(TRECHO_ANTIGO, TRECHO_NOVO)
    } else {
      throw new Error('secao 13.2 antiga nao encontrada no prompt')
    }

    agent.set('system_prompt', novo)
    app.save(agent)
  },
  (app) => {
    const agent = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
    if (!agent) return
    const atual = agent.getString('system_prompt') || ''
    if (atual.indexOf(TRECHO_NOVO) >= 0) {
      agent.set('system_prompt', atual.replace(TRECHO_NOVO, TRECHO_ANTIGO))
      app.save(agent)
    }
  },
)
