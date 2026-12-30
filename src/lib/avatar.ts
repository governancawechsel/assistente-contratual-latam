/**
 * Avatar do assistente — bonequinho estilo colecionável de vinil, baseado na
 * foto de referência: pele morena, cabelo grisalho ralo com entrada, bigode e
 * cavanhaque, óculos retangulares de aro escuro e camisa azul-marinho.
 * WebP embutido como data URI, em fragmentos curtos (a ferramenta de escrita
 * do projeto só aceita texto e trunca strings longas).
 */
const B64 = [
  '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',
  '+1D4AAAA',
].join('')

export const funkoAvatar = `data:image/webp;base64,${B64}`

export const funkoAvatarAlt =
  'Avatar do assistente: bonequinho de pele morena, cabelo grisalho ralo e óculos de aro escuro'
