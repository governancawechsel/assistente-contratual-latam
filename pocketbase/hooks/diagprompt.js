/// <reference path="../pb_data/types.d.ts" />
/**
 * DIAGNÓSTICO TEMPORÁRIO — mede o custo de montar o prompt do agente.
 *
 * DESATIVADO em 30/12: cumpriu o papel (mostrou que o banco responde em ~20ms e
 * que o tempo está no runtime do modelo, não na montagem). Fica o arquivo vazio
 * de rotas para não expor diagnóstico em produção; apagar hook quebra o deploy.
 *
 * Para reativar, basta devolver o conteúdo da rota /backend/v1/_diag/prompt.
 */
