/// <reference path="../pb_data/types.d.ts" />
/**
 * ROTA REMOVIDA — conferência das bases da carga do monitoramento, usada uma
 * vez para responder ao dono quais bases o agente usa (34 bases, 628 OS).
 *
 * O arquivo fica como placeholder porque apagar um hook quebra o deploy.
 * Para repetir a conferência: `GET /backend/v1/monitoramento/status` dá o total,
 * e a lista por base sai do resumo em fontes_estruturadas.
 */
