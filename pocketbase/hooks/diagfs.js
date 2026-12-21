/// <reference path="../pb_data/types.d.ts" />
/**
 * Diagnóstico TEMPORÁRIO: descobre de onde o hook consegue ler um arquivo do
 * projeto. Se der certo, o índice do inventário (552 KB) fica como arquivo no
 * repositório em vez de virar dezenas de migrations.
 */
routerAdd('GET', '/backend/v1/_diag/fs', (e) => {
  const candidatos = [
    'pb_hooks/inventario/teste.txt',
    '/data/recrear-interface-clone-00812/pb_hooks/inventario/teste.txt',
    'pocketbase/pb_hooks/inventario/teste.txt',
    '../pb_hooks/inventario/teste.txt',
  ]
  const saida = []
  for (let i = 0; i < candidatos.length; i++) {
    try {
      const txt = String($os.readFile(candidatos[i]))
      saida.push({ caminho: candidatos[i], ok: true, conteudo: txt.slice(0, 40) })
    } catch (err) {
      saida.push({ caminho: candidatos[i], ok: false, erro: String(err).slice(0, 70) })
    }
  }
  // Lista o que existe no diretório de trabalho, para achar o caminho real.
  let listagem = []
  try {
    const dir = String($os.readDir('.'))
    listagem = dir.split('\n').slice(0, 40)
  } catch (err) {
    listagem = ['readDir falhou: ' + String(err).slice(0, 60)]
  }
  return e.json(200, { tentativas: saida, cwd: listagem })
})
