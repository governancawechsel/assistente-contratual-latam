/**
 * liminhaNotebook — pose "notebook" do Liminha.
 *
 * ESTADO ATUAL (30/12): reaproveita a arte verificada de `liminha.ts`.
 * A leitura de "estou digitando" vem da ANIMAÇÃO no componente, não de uma
 * imagem diferente.
 *
 * POR QUE NÃO HÁ UMA IMAGEM PRÓPRIA AQUI
 * As imagens novas (recortadas da grade de 6 poses que o dono enviou) precisam
 * entrar como ARQUIVO binário em `public/mascote/`. A gravação por texto do
 * projeto trunca/corrompe base64 longo, e o resultado é imagem quebrada sem
 * erro no console. Até esse upload existir, esta pose usa a arte que
 * comprovadamente renderiza.
 */
export { liminhaAvatar as liminhaNotebook, liminhaAvatarAlt as liminhaNotebookAlt } from './liminha'
