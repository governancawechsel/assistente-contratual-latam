/**
 * liminhaPensando — pose "pensando" do Liminha.
 *
 * ESTADO ATUAL (30/12): reaproveita a arte verificada de `liminha.ts`.
 * A diferenciação da pose "pensando" é feita por ANIMAÇÃO CSS no componente
 * (balanço curto + brilho suave), não por uma imagem nova.
 *
 * POR QUE NÃO HÁ UMA IMAGEM PRÓPRIA AQUI
 * A tentativa de embutir o PNG novo em base64 produzia arquivo corrompido na
 * gravação — imagem quebrada, sem erro no console. A arte nova precisa entrar
 * como ARQUIVO binário (public/mascote/*.png), não como texto no bundle.
 * Enquanto isso não acontece, esta pose usa a arte que comprovadamente
 * renderiza, e o estado é comunicado pela animação.
 */
export { liminhaAvatar as liminhaPensando, liminhaAvatarAlt as liminhaPensandoAlt } from './liminha'
