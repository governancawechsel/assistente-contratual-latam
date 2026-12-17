/**
 * 0038 — Organograma: separa GESTOR DA BASE de SUPERVISOR do organograma.
 *
 * A fonte `organograma` da coleção fontes_estruturadas foi criada na 0035 a partir
 * do DESENHO das páginas 24-25 do contrato. Em 17/12 o dono enviou a planilha
 * "Organograma Simplificado - Wechsel" (aba FUNCOES, 32 pessoas, hierarquia por
 * GestorID e Nivel_Hierarquico), que é a versão VIGENTE.
 *
 * O que a planilha corrige em relação ao contrato:
 * - Gestor do Contrato: Cleiton Alves (o contrato não trazia esse cargo; trazia
 *   Rodrigo Santos como Gestão Contratual).
 * - Coordenação das bases: Laudelino Lima (contrato: Laudelino Rodrigues).
 * - MRO: Vitor Rios (contrato: Victor Rios) e DOIS supervisores de manutenção,
 *   Emerson e Marlon (o contrato só nomeava Emerson).
 * - Estrutura administrativa completa: call center, credenciamento, financeiro.
 *
 * SEGUNDA CORREÇÃO (esta migration)
 * Depois da 0037, perguntado "quem supervisiona a base MRO", o agente respondeu
 * Felipe Chaves — o GESTOR do cadastro de bases, não o supervisor do organograma.
 * A fonte listava as duas coisas, mas sem dizer qual responde a qual pergunta.
 * Agora ela traz um bloco explícito de leitura por base, com o caso MRO resolvido:
 * coordenação de Vitor Rios, supervisão de Emerson e Marlon; Felipe Chaves é o
 * gestor contratual da base.
 *
 * Atualiza o registro existente; não cria outro.
 */
migrate(
  (app) => {
    const CONTEUDO = [
      'ORGANOGRAMA DA WECHSEL NO CONTRATO LATAM — FONTE OFICIAL',
      'Origem: planilha "Organograma Simplificado - Wechsel", aba FUNCOES, enviada pela',
      'gestão em 17/12/2026. Esta é a versão VIGENTE e prevalece sobre o organograma',
      'desenhado nas páginas 24-25 do contrato, que é mais antigo.',
      'Total de pessoas: 32.',
      '',
      'COMO LER',
      'Cada linha traz: nome — cargo (área) — responde a quem.',
      'O nível 1 é o topo; quem não tem gestor indicado está no topo da própria linha.',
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
      '- Angelo — Supervisor (nível 4) — responde a Laudelino Lima (Coord. BASES). Supervisão de campo.',
      '- Felipe — Supervisor (nível 4) — responde a Laudelino Lima (Coord. BASES). Supervisão de campo.',
      '- Jefferson — Supervisor (nível 4) — responde a Laudelino Lima (Coord. BASES). Supervisão de campo.',
      '- Tawany — Lider Operacional (nível 4) — responde a Laudelino Lima (Coord. BASES). Liderança operacional / planejamento.',
      '- Bruna Fontes — Analista de planejamento — sem gestor indicado (topo da linha). Responsável indicado na planilha de bases.',
      '- Deyse Alves — Analista de planejamento — sem gestor indicado (topo da linha). Responsável indicado na planilha de bases.',
      '- Filipe Chaves — Supervisor de base — sem gestor indicado (topo da linha). Responsável indicado na planilha de bases.',
      '- Jefferson Souza — Supervisor de base — sem gestor indicado (topo da linha). Responsável indicado na planilha de bases.',
      '- Luana Marcely — Analista de planejamento — sem gestor indicado (topo da linha). Responsável indicado na planilha de bases.',
      '- Marco Giovane — Analista de planejamento — sem gestor indicado (topo da linha). Responsável indicado na planilha de bases.',
      '- Mariane Santos — Orçamentista — sem gestor indicado (topo da linha). Responsável indicado na planilha de bases.',
      '- Victor — Supervisor de base — sem gestor indicado (topo da linha). Responsável indicado na planilha de bases.',
      '- Ângelo Lopes — Supervisor de base — sem gestor indicado (topo da linha). Responsável indicado na planilha de bases.',
      '',
      'ÁREA: MRO',
      '- Vitor Rios — Coord. MRO (nível 3) — responde a Cleiton Alves (Gestor do Contrato). Coordenação MRO.',
      '- Emerson — Sup. Manutenção (nível 4) — responde a Vitor Rios (Coord. MRO). Supervisão de manutenção MRO.',
      '- Katia — Adm – Afastada (nível 4) — responde a Vitor Rios (Coord. MRO). Afastada conforme organograma.',
      '- Marlon — Sup. Manutenção (nível 4) — responde a Vitor Rios (Coord. MRO). Supervisão de manutenção MRO.',
      '- Pedro — Tec. Edificações (nível 4) — responde a Vitor Rios (Coord. MRO). Apoio técnico de edificações MRO.',
      '',
      'ÁREA: PLANEJAMENTO',
      '- Bruna — Analista Planej. (nível 5) — responde a Tawany (Lider Operacional). Planejamento.',
      '- Luana — Analista Planej. (nível 5) — responde a Tawany (Lider Operacional). Planejamento.',
      '- Marco — Analista Planej. (nível 5) — responde a Tawany (Lider Operacional). Planejamento.',
      '',
      'ÁREA: ORÇAMENTOS',
      '- Deyse — Orçamentista (nível 5) — responde a Tawany (Lider Operacional). Orçamentos.',
      '- Mariane — Orçamentista (nível 5) — responde a Tawany (Lider Operacional). Orçamentos.',
      '',
      'ÁREA: ADMINISTRATIVO',
      '- Alessandra — Adm – Abertura OS (nível 4) — responde a Cristiane (Líder Operacional). Abertura de OS.',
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
      '- Eduardo Lima → Cleiton Alves → Cristiane → Alessandra (Adm – Abertura OS)',
      '- Eduardo Lima → Cleiton Alves → Cristiane → Ana Carolina (Adm - Credencial)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Angelo (Supervisor)',
      '- Eduardo Lima → Cleiton Alves → Vitor Rios → Emerson (Sup. Manutenção)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Felipe (Supervisor)',
      '- Eduardo Lima → Cleiton Alves → Cristiane → Giulia Cordeiro (Call Center - Wechsel)',
      '- Eduardo Lima → Cleiton Alves → Cristiane → Gleison Barros (Call Center - Wechsel)',
      '- Eduardo Lima → Cleiton Alves → Cristiane → Gracy Kelly (Adm - Financeiro)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Jefferson (Supervisor)',
      '- Eduardo Lima → Cleiton Alves → Vitor Rios → Katia (Adm – Afastada)',
      '- Eduardo Lima → Cleiton Alves → Vitor Rios → Marlon (Sup. Manutenção)',
      '- Eduardo Lima → Cleiton Alves → Vitor Rios → Pedro (Tec. Edificações)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Tawany (Lider Operacional)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Tawany → Bruna (Analista Planej.)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Tawany → Deyse (Orçamentista)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Tawany → Luana (Analista Planej.)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Tawany → Marco (Analista Planej.)',
      '- Eduardo Lima → Cleiton Alves → Laudelino Lima → Tawany → Mariane (Orçamentista)',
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
      'de manutenção do MRO. Nas demais bases, o supervisor de campo é Angelo, Felipe ou',
      'Jefferson, todos respondendo a Laudelino Lima (Coord. BASES).',
      '',
      'OBSERVAÇÕES REGISTRADAS',
      '- Katia está como "Adm – Afastada" na área MRO: consta afastada conforme o organograma.',
      '- P024 a P032 repetem pessoas já listadas acima (Ângelo Lopes/Angelo, Filipe Chaves/Felipe,',
      '  Jefferson Souza/Jefferson, Victor/Vitor Rios, Bruna Fontes/Bruna, Marco Giovane/Marco,',
      '  Deyse Alves/Deyse, Luana Marcely/Luana, Mariane Santos/Mariane). São a mesma pessoa com',
      '  grafia ou nome completo; a referência de base usa o nome da planilha de bases.',
      '- Diverge do organograma do contrato em: Laudelino Lima (contrato: Laudelino Rodrigues),',
      '  Vitor Rios (contrato: Victor Rios) e Cleiton Alves como Gestor do Contrato, cargo que o',
      '  contrato não traz. Vale ESTA planilha, por ser a versão mais recente.',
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
    reg.set('titulo', 'Organograma da Wechsel no contrato LATAM (planilha oficial)')
    reg.set('conteudo', CONTEUDO)
    reg.set(
      'gatilhos',
      'organograma,responsavel,responsavel por,quem responde,quem cuida,diretor,gestor do contrato,coordenador,coordenacao,supervisor,supervisao,hierarquia,estrutura da equipe,quem e o,quem faz,quem manda,cadeia de comando,chefe,reporta a',
    )
    app.save(reg)
  },
  (app) => {
    // Rollback vazio: a versão anterior é a da migration 0037, reaplicável.
  },
)
