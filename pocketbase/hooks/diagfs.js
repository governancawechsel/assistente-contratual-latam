/// <reference path="../pb_data/types.d.ts" />
/**
 * Diagnóstico TEMPORÁRIO: lista o conteúdo de pb_hooks para achar onde o build
 * coloca arquivos auxiliares.
 */
routerAdd('GET', '/backend/v1/_diag/fs', (e) => {
  const saida = {}
  const alvos = ['pb_hooks', 'pb_hooks/inventario', 'pb_migrations', 'pb_data']
  for (let i = 0; i < alvos.length; i++) {
    try {
      saida[alvos[i]] = String($os.readDir(alvos[i])).split('\n').slice(0, 25)
    } catch (err) {
      saida[alvos[i]] = 'erro: ' + String(err).slice(0, 60)
    }
  }
  return e.json(200, saida)
})
