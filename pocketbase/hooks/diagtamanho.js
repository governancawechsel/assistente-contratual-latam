/// <reference path="../pb_data/types.d.ts" />
/**
 * DIAGNÓSTICO TEMPORÁRIO — tamanho de cada bloco do prompt.
 *
 * DESATIVADO em 30/12: mostrou que o prompt fica em ~3,8 KB (não era o tamanho
 * a causa da demora) e que os blocos de bases e organograma só entram quando a
 * pergunta é sobre eles. O gargalo era o tool-calling, tratado na 0056.
 *
 * Para reativar, devolver a rota /backend/v1/_diag/tamanho.
 */
