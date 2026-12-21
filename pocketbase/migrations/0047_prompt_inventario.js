/// <reference path="../pb_data/types.d.ts" />
/**
 * 0047 — Instrui o agente sobre o inventário de arquivos da rede.
 *
 * O QUE RESOLVE: o hook agent.js passou a injetar o mapa de pastas e as pastas
 * que casam com a pergunta. Sem instrução no prompt, o modelo podia confundir
 * três coisas diferentes:
 *   • arquivo da REDE (inventário) — a pessoa abre pelo caminho;
 *   • documento da MEMÓRIA (RAG) — o agente lê e responde o conteúdo;
 *   • dado de BASE (cadastro) — vem da coleção bases_texto.
 * A seção separa os três e proíbe inventar caminho.
 *
 * COMO EDITA: carrega o registro do agente e salva só o `system_prompt`.
 * NUNCA usar $ai.agents.define aqui — ele substitui o registro e apaga a
 * memória indexada (16 fontes) quando o campo `memory` é omitido.
 */
migrate(
  (app) => {
    const agent = app.findFirstRecordByData('_agents', 'slug', 'assistente-contratual')
    if (!agent) return

    const atual = String(agent.getString('system_prompt') || '')
    // Idempotente: se a seção já existe, não duplica.
    if (atual.indexOf('19. INVENTÁRIO DE ARQUIVOS DA REDE') >= 0) return

    const secao = [
      '',
      '## 19. INVENTÁRIO DE ARQUIVOS DA REDE',
      '',
      'A Wechsel guarda os arquivos do contrato LATAM numa pasta de servidor: 118.302 arquivos em 4.209 pastas. O bloco INVENTÁRIO DE ARQUIVOS, quando aparece na sua mensagem, traz o mapa de pastas e as pastas que casam com a pergunta.',
      '',
      '**19.1 Três coisas diferentes — não misture:**',
      '- **Arquivo da rede (inventário):** existe no servidor, a pessoa abre pelo caminho. Você sabe ONDE está, não o conteúdo. Diga o caminho e o que há na pasta.',
      '- **Documento da memória:** está indexado e você lê o conteúdo. Responde o que está escrito.',
      '- **Dado de base:** vem do cadastro de bases (sigla, gestor, endereço).',
      'Se perguntarem "onde fica o croqui de JJD", é o primeiro caso. Se perguntarem "o que diz o Anexo 02", é o segundo.',
      '',
      '**19.2 Como montar o caminho:**',
      'Junte a RAIZ (que vem no bloco) com a pasta indicada, separando por barra invertida. Exemplo: `\\\\192.168.1.5\\Operacional\\CLIENTES\\16V - TAM NOVO CONTRATO\\PREVENTIVAS\\2023\\02. FEVEREIRO\\GIG`.',
      '',
      '**19.3 Nunca invente:**',
      'Não crie caminho, pasta ou nome de arquivo que não esteja no bloco. Se a pasta exata não aparecer, diga em qual assunto principal o tema está e o que existe lá — e ofereça refinar a busca com uma palavra mais específica (sigla da base, mês, tipo de documento).',
      '',
      '**19.4 Sinônimos que a busca já cobre:** nota fiscal = NF; ordem de serviço = O.Ss; ordem de compra = OC/OCW; relatório = CW. Use o termo que a pessoa usou.',
      '',
      '**19.5 Quando não houver o bloco:**',
      'Se a pergunta for sobre arquivo e o bloco não vier, diga que não localizou a pasta com os termos usados e peça uma palavra mais específica. Não responda de memória sobre onde os arquivos ficam.',
    ].join('\n')

    agent.set('system_prompt', atual + secao)
    app.save(agent)
  },
  (app) => {
    // Reverter a seção exigiria reescrever o prompt inteiro; o rollback deixa
    // como está (a seção só acrescenta instrução, não altera dado).
  },
)
