import { temPermissao } from "./permissoes";

// "Criar artigo a partir deste chamado": um chamado fechado vira o rascunho de
// um artigo da base de conhecimento (problema = descrição; solução = última
// resposta do atendente). A pessoa revisa antes de publicar.

export function podeCriarArtigo(usuario, ticket) {
  return Boolean(ticket) && ticket.status === "FECHADO" && temPermissao(usuario, "base.gerenciar");
}

// Último comentário do atendente responsável; sem ele, o último de alguém da
// equipe (qualquer pessoa que não seja o solicitante).
export function solucaoDoChamado(ticket) {
  const comentarios = ticket?.comentarios ?? [];
  const autor = (c) => c.usuario?.id ?? c.usuarioId;
  const doAtendente = comentarios.filter((c) => ticket.tecnico?.id && autor(c) === ticket.tecnico.id);
  const daEquipe = comentarios.filter((c) => autor(c) !== ticket.solicitante?.id && autor(c) !== ticket.solicitanteId);
  return (doAtendente.at(-1) ?? daEquipe.at(-1))?.mensagem?.trim() ?? "";
}

// { titulo, categoriaId, conteudo } para preencher o cadastro de artigo.
export function artigoDoChamado(ticket) {
  const solucao = solucaoDoChamado(ticket) || "(Descreva aqui como o problema foi resolvido.)";
  return {
    titulo: ticket.titulo ?? "",
    categoriaId: ticket.categoria?.id ? String(ticket.categoria.id) : "",
    conteudo: [
      `Problema: ${ticket.descricao?.trim() ?? ""}`,
      "",
      `Solução: ${solucao}`,
      "",
      `(Artigo criado a partir do chamado #${ticket.id}.)`,
    ].join("\n"),
  };
}
