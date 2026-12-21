/// <reference path="../pb_data/types.d.ts" />
/**
 * Diagnóstico TEMPORÁRIO: descobre de onde o hook consegue ler um arquivo do
 * projeto. Se der certo, o índice do inventário (552 KB) fica como arquivo no
 * repositório em vez de virar dezenas de migrations.
 */
routerAdd('GET', '/backend/v1/_diag/fs', (e) => {
  const candidatos = [
    'inventario/teste.txt',
    './inventario/teste.txt',
    'pb_hooks/inventario/teste.txt',
    '/pb_hooks/inventario/teste.txt',
    'pocketbase/inventario/teste.txt',
    '/app/pocketbase/inventario/teste.txt',
  ]
  const saida = []
  let cwd = ''
  try {
    cwd = String($os.getwd())
  } catch (err) {
    cwd = 'getwd falhou: ' + String(err)
  }
  for (let i = 0; i < candidatos.length; i++) {
    try {
      const txt = String($os.readFile(candidatos[i]))
      saida.push({ caminho: candidatos[i], ok: true, tamanho: txt.length })
    } catch (err) {
      saida.push({ caminho: candidatos[i], ok: false, erro: String(err).slice(0, 80) })
    }
  }
  return e.json(200, { cwd: cwd, tentativas: saida })
})
