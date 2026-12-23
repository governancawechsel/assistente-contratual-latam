/// <reference path="../pb_data/types.d.ts" />
/**
 * DIAGNÓSTICO TEMPORÁRIO (será removido): o backend consegue falar com o
 * conector do SharePoint para buscar a planilha sozinho?
 *
 * Se der certo, a sincronização diária pode ser um cronAdd no próprio Skip —
 * sem depender de mim para atualizar a base todos os dias.
 */
routerAdd('GET', '/backend/v1/_diag/conn', (e) => {
  const saida = { temToken: false, temUrl: false, url: '', tentativas: [] }
  const token = $secrets.get('SKIP_CONNECTORS_TOKEN')
  const base = $secrets.get('SKIP_CONNECTORS_URL')
  saida.temToken = !!token
  saida.temUrl = !!base
  saida.url = String(base || '').slice(0, 60)

  const caminhos = ['/tools', '/v1/tools', '/api/v1/tools', '/health']
  for (let i = 0; i < caminhos.length; i++) {
    const alvo = String(base) + caminhos[i]
    try {
      const res = $http.send({
        url: alvo,
        method: 'GET',
        headers: { Authorization: 'Bearer ' + token },
        timeout: 15,
      })
      saida.tentativas.push({
        caminho: caminhos[i],
        status: res.statusCode,
        corpo: String(res.body || '').slice(0, 200),
      })
    } catch (err) {
      saida.tentativas.push({ caminho: caminhos[i], erro: String(err).slice(0, 120) })
    }
  }
  return e.json(200, saida)
})
