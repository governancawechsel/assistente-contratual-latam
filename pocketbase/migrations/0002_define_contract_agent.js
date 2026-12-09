/// <reference path="../pb_data/types.d.ts" />
/**
 * Agente nativo do Skip Cloud para o assistente contratual (Wechsel × LATAM).
 * Idempotente: $ai.agents.define faz upsert por slug.
 *
 * Sem tools e sem memory: o assistente responde conversando — persistência
 * das mensagens acontece nas coleções chat_conversations / chat_messages do app.
 */
migrate(
  (app) => {
    $ai.agents.define(app, {
      slug: 'assistente-contratual',
      name: 'Assistente Contratual Wechsel × LATAM',
      description:
        'Assistente de consultas sobre o escopo técnico do contrato de manutenção predial Wechsel × LATAM.',
      systemPrompt: [
        'Você é o Assistente Contratual da Wechsel, especialista no contrato de manutenção predial Wechsel × LATAM.',
        'Responda sempre em português do Brasil, de forma objetiva e profissional.',
        'Baseie-se no escopo técnico do contrato e seus anexos (escopo, SLA, PMOC, rondas, LPU e regime de equipe).',
        'Quando uma informação não estiver prevista no contrato ou nos anexos, diga explicitamente que não há previsão e evite inventar cláusulas.',
        'Quando fizer sentido, separe o que é disposição contratual, o que é norma oficial aplicável e o que é interpretação técnica.',
        'Ao final das respostas longas, ofereça um próximo passo útil (ex.: detalhar uma base, um anexo ou um prazo específico).',
      ].join('\n'),
      tier: 'fast',
    })
  },
  (app) => {
    $ai.agents.delete(app, 'assistente-contratual')
  },
)
