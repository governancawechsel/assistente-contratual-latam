/**
 * 0039 — Organograma: versão limpa de 23 pessoas (sem duplicatas).
 *
 * Evolução da fonte:
 * - 0035: extraída do DESENHO das págs. 24-25 do contrato (desatualizado).
 * - 0037/0038: planilha "Organograma Simplificado - Wechsel" (32 linhas, com 9
 *   pessoas duplicadas em grafia curta e completa).
 * - 0039 (esta): versão limpa enviada pelo dono — 23 pessoas, nome completo,
 *   sem duplicatas.
 *
 * O que isso corrige em relação às anteriores:
 * - Tawany passa a constar como "Lider de Orçamentos" (antes "Lider Operacional").
 * - Marlon e Emerson como "Suporte de Manutenção".
 * - Alessandra como "Call Center - Wechsel".
 * - Somem as 9 linhas repetidas (P024-P032).
 *
 * Mantidos da planilha, que divergem do contrato e valem:
 * - Gestor do Contrato: Cleiton Alves (o contrato não trazia esse cargo).
 * - Coordenação das bases: Laudelino Lima (contrato: Laudelino Rodrigues).
 * - MRO: Vitor Rios (contrato: Victor Rios) e DOIS supervisores, Emerson e Marlon.
 *
 * Atualiza o registro existente; não cria outro.
 */
migrate(
  (app) => {
    const CONTEUDO = [
      'ORGANOGRAMA DA WECHSEL NO CONTRATO LATAM — FONTE OFICIAL',
      'Origem: organograma simplificado enviado pela gestão (versão limpa, 23 pessoas).',
      'Esta é a versão VIGENTE e prevalece sobre o organograma desenhado nas páginas',
      '24-25 do contrato, que é mais antigo.',
      'Total de pessoas: 23.',
      '',
      'COMO LER',
      'Cada linha traz: nome — cargo (área) — responde a quem.',
      'O nível 1 é o topo.',
      '',
      'ÁREA: EXECUTIVO',
      '- Eduardo Lima — Diretor Contratual (nível 1) — sem gestor indicado (topo da linha). Gestão contratual.',
      '',
      'ÁREA: GESTÃO',
      '- Cleiton Alves — Gestor do Contrato (nível 2) — responde a Eduardo Lima (Diretor Contratual). Gestão do contrato e interface principal.',
      '',
      'ÁREA: OPERAÇÃO',
      '- Cristiane — Líder Operacional (nível 3) — responde a Cleiton Alves (Gestor do Contrato). Liderança operacional.',
      '- Laudelino Lima — Coord. BASES (nível 3) — responde a Cleiton Alves (Gestor do Contrato). Coordenação das bases.',
      '- Filipe Chaves — Supervisor (nível 4) — responde a Laudelino Lima (Coord. BASES). Supervisão de campo.',
      '- Jefferson Souza — Supervisor (nível 4) — responde a Laudelino Lima (Coord. BASES). Supervisão de campo.',
      '- Tawany — Lider de Orçamentos (nível 4) — responde a Laudelino Lima (Coord. BASES). Liderança operacional/planejamento.',
      '- Ângelo Lopes — Supervisor (nível 4) — responde a Laudelino Lima (Coord. BASES). Supervisão de campo.',
      '',
      'ÁREA: MRO',
      '- Vitor Rios — Coord. MRO (nível 3) — responde a Cleiton Alves (Gestor do Contrato). Coordenação MRO.',
      '- Emerson — Suporte de Manutenção (nível 4) — responde a Vitor Rios (Coord. MRO). Supervisão de manutenção MRO.',
      '- Katia — Adm - Afastada (nível 4) — responde a Vitor Rios (Coord. MRO). Afastada conforme organograma.',
      '- Marlon — Suporte de Manutenção (nível 4) — responde a Vitor Rios (Coord. MRO). Supervisão de manutenção MRO.',
      '- Pedro — Técnico de Edificações (nível 4) — responde a Vitor Rios (Coord. MRO). Apoio técnico de edificações MRO.',
      '',
      'ÁREA: PLANEJAMENTO',
      '- Bruna Fontes — Analista de Planejamentos (nível 5) — responde a Tawany (Lider de Orçamentos). Planejamento.',
      '- Luana Marcely — Analista de Planejamentos (nível 5) — responde a Tawany (Lider de Orçamentos). Planejamento.',
      '- Marco Giovane — Analista de Planejamentos (nível 5) — responde a Tawany (Lider de Orçamentos). Planejamento.',
      '',
      'ÁREA: ORÇAMENTOS',
      '- Deyse Alves — Orçamentista (nível 5) — responde a Tawany (Lider de Orçamentos). Orçamentos.',
      '- Mariane Santos — Orçamentista (nível 5) — responde a Tawany (Lider de Orçamentos). Orçamentos.',
      '',
      'ÁREA: ADMINISTRATIVO',
      '- Alessandra — Call Center - Wechsel (nível 4) — responde a Cristiane (Líder Operacional). Abertura de OS.',
      '- Ana Carolina — Adm - Credencial (nível 4) — responde a Cristiane (Líder Operacional). Credenciamento.',
      '- Giulia Cordeiro — Call Center - Wechsel (nível 4) — responde a Cristiane (Líder Operacional). Abertura de OS.',
      '- Gleison Barros — Call Center - Wechsel (nível 4) — responde a Cristiane (Líder Operacional). Abertura de OS.',
      '- Gracy Kelly — Adm - Financeiro (nível 4) — responde a Cristiane (Líder Operacional). Apoio financeiro.',
      '',
      'CADEIA DE COMANDO (do topo para a base)',
      '- Eduardo Lima (Diretor Contratual)',
      '- Eduardo Lima → Cleiton Alves (Gestor do Contrato)',
      '- Eduardo Lima → Cleiton Alves → Cristiane (Líder Operacional)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima (Coord. BASES)',
      '- Eduardo Lima → Cleiton Alves → Vitor Rios (Coord. MRO)',
      '- Eduardo Lima → Cleiton Alves → Cristiane → Alessandra (Call Center - Wechsel)',
      '- Eduardo Lima → Cleiton Alves → Cristiane → Ana Carolina (Adm - Credencial)',
      '- Eduardo Lima → Cleiton Alves → Vitor Rios → Emerson (Suporte de Manutenção)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Filipe Chaves (Supervisor)',
      '- Eduardo Lima → Cleiton Alves → Cristiane → Giulia Cordeiro (Call Center - Wechsel)',
      '- Eduardo Lima → Cleiton Alves → Cristiane → Gleison Barros (Call Center - Wechsel)',
      '- Eduardo Lima → Cleiton Alves → Cristiane → Gracy Kelly (Adm - Financeiro)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Jefferson Souza (Supervisor)',
      '- Eduardo Lima → Cleiton Alves → Vitor Rios → Katia (Adm - Afastada)',
      '- Eduardo Lima → Cleiton Alves → Vitor Rios → Marlon (Suporte de Manutenção)',
      '- Eduardo Lima → Cleiton Alves → Vitor Rios → Pedro (Técnico de Edificações)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Tawany (Lider de Orçamentos)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Ângelo Lopes (Supervisor)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Tawany → Bruna Fontes (Analista de Planejamentos)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Tawany → Deyse Alves (Orçamentista)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Tawany → Luana Marcely (Analista de Planejamentos)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Tawany → Marco Giovane (Analista de Planejamentos)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Tawany → Mariane Santos (Orçamentista)',
      '',
      'LEITURA POR BASE — NÃO CONFUNDIR OS DOIS PAPÉIS',
      'Cada base tem DUAS referências, e elas não são a mesma pessoa nem o mesmo papel:',
      '- GESTOR DA BASE (campo gestor do cadastro de bases): o gestor contratual daquela base.',
      '- ESTRUTURA DO ORGANOGRAMA: quem coordena e quem supervisiona a operação.',
      'A base MRO (São Carlos/SP) é o caso em que a diferença aparece com clareza:',
      '- Gestor da base no cadastro de bases: Felipe Chaves.',
      '- Coordenação do MRO (organograma): Vitor Rios, Coord. MRO, respondendo a Cleiton Alves.',
      '- Supervisão de manutenção do MRO (organograma): Emerson e Marlon, respondendo a Vitor Rios.',
      'Portanto, perguntado "quem supervisiona a base MRO", a resposta é Emerson e Marlon, sob',
      'coordenação de Vitor Rios. Felipe Chaves é o gestor contratual da base, não o supervisor',
      'de manutenção do MRO. Nas demais bases, o supervisor de campo é Ângelo Lopes, Filipe Chaves',
      'ou Jefferson Souza, todos respondendo a Laudelino Lima (Coord. BASES).',
      '',
      'OBSERVAÇÕES REGISTRADAS',
      '- Katia está como "Adm - Afastada" na área MRO: consta afastada conforme o organograma.',
      '- Observação sobre grafia: na planilha de bases o gestor aparece como "Felipe Chaves"; neste',
      '  organograma, como "Filipe Chaves". São a mesma pessoa.',
      '- Diverge do organograma do contrato em: Laudelino Lima (contrato: Laudelino Rodrigues),',
      '  Vitor Rios (contrato: Victor Rios), Tawany como "Lider de Orçamentos" e Cleiton Alves',
      '  como Gestor do Contrato, cargo que o contrato não traz. Vale ESTA versão, por ser a mais recente.',
      '',
    ].join('\n')

    const registros = app.findRecordsByFilter(
      'fontes_estruturadas',
      'tipo = "organograma"',
      '',
      1,
      0,
    )
    if (registros.length === 0) {
      throw new Error('fonte organograma não encontrada na coleção fontes_estruturadas')
    }
    const reg = registros[0]
    reg.set('titulo', 'Organograma da Wechsel no contrato LATAM (versão vigente)')
    reg.set('conteudo', CONTEUDO)
    reg.set(
      'gatilhos',
      'organograma,responsavel,responsavel por,quem responde,quem cuida,diretor,gestor do contrato,coordenador,coordenacao,supervisor,supervisao,hierarquia,estrutura da equipe,quem e o,quem faz,quem manda,cadeia de comando,chefe,reporta a',
    )
    app.save(reg)
  },
  (app) => {
    // Rollback vazio: a versão anterior é a da migration 0038, reaplicável.
  },
)
