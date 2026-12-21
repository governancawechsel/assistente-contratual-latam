/// <reference path="../pb_data/types.d.ts" />
/**
 * ROTA REMOVIDA — importação do inventário de arquivos, usada uma única vez
 * para carregar as 4.209 pastas na coleção inventario_arquivos e gravar o mapa
 * em fontes_estruturadas.
 *
 * A carga está feita; manter uma rota de escrita em massa seria uma porta
 * aberta. O arquivo fica como placeholder porque apagar um hook quebra o
 * deploy (`file not found on pod`).
 *
 * Para RECARREGAR o índice no futuro (planilha nova do dono): regerar
 * work/latam/inventario/lotes.json com scripts/gera_mapa_inventario.py e
 * reabrir esta rota temporariamente com o segredo IMPORT_KEY.
 */
