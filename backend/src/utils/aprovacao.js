// Regras da aprovação do gestor. Funções puras: devolvem a mensagem de erro para
// a API (ou null quando pode seguir), como as regras de suspensão.
//
// Fluxo: a categoria do chamado pode exigir aprovação (Categoria.exigeAprovacao).
// Nesse caso o chamado nasce PENDENTE e o gestor de quem pediu aprova ou rejeita.
// Rejeitar fecha o chamado com o motivo. Enquanto está pendente ninguém da
// equipe consegue mexer no atendimento.
//
// Quem aprova é o gestor do SETOR DO SOLICITANTE, não o do setor do chamado
// (Ticket.departamentoId é o setor responsável pelo atendimento: TI, RH...).
// A aprovação responde "a área de quem pede autoriza este gasto/pedido?": um
// notebook pedido pelo Comercial é aprovado pelo gestor do Comercial, e não
// pelo gestor da TI, que só vai atender depois.

// Setor cujo gestor decide a aprovação. `ticket.solicitante` precisa vir com o
// departamentoId (o include do controller já traz).
export function setorDaAprovacao(ticket) {
  return ticket?.solicitante?.departamentoId ?? null;
}

export function statusInicialAprovacao(categoria) {
  return categoria?.exigeAprovacao ? "PENDENTE" : "NAO_EXIGIDA";
}

// Bloqueia o atendimento (mudar status, suspender, retomar, atribuir) de um
// chamado que ainda espera ou foi barrado pelo gestor.
export function erroDeAprovacao(ticket) {
  if (ticket.aprovacaoStatus === "PENDENTE") return "Chamado aguardando aprovação do gestor";
  if (ticket.aprovacaoStatus === "REJEITADA") return "Chamado rejeitado pelo gestor";
  return null;
}

export function erroAoDecidir(ticket) {
  return ticket.aprovacaoStatus === "PENDENTE" ? null : "Este chamado não está aguardando aprovação";
}

// ADMIN decide qualquer chamado; o gestor só os pedidos de gente do seu setor.
// aprovador: { papel, departamentoId } lido do banco (o token não traz o setor).
export function podeDecidirAprovacao(aprovador, ticket) {
  if (!aprovador) return false;
  if (aprovador.papel === "ADMIN") return true;
  return Boolean(aprovador.departamentoId) && aprovador.departamentoId === setorDaAprovacao(ticket);
}

export function comentarioDeAprovacao(nome) {
  return `Chamado aprovado por ${nome}.`;
}

export function comentarioDeRejeicao(nome, motivo) {
  return `Chamado rejeitado por ${nome}. Motivo: ${motivo}`;
}
