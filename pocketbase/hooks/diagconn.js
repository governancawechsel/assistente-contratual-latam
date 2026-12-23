/// <reference path="../pb_data/types.d.ts" />
/**
 * ROTA REMOVIDA — diagnóstico de acesso do backend ao conector do SharePoint.
 * Resultado: o pod não recebe SKIP_CONNECTORS_URL nem SKIP_CONNECTORS_TOKEN
 * (chegam vazios), então o backend NÃO consegue buscar a planilha sozinho. A
 * atualização depende de uma sessão com a conexão Microsoft do usuário.
 *
 * O arquivo fica como placeholder porque apagar um hook quebra o deploy.
 */
