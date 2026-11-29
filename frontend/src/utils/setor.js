// "Setor" é o nome que as telas usam para o model Departamento.
//
// O setor do chamado (Ticket.departamentoId) é o SETOR RESPONSÁVEL PELO
// ATENDIMENTO: para onde o chamado vai (TI, Financeiro, RH...). Não é o setor
// de quem abriu, por isso o campo não vem preenchido com o setor do usuário.

export const ROTULO_SETOR_RESPONSAVEL = "Setor responsável";
export const TODOS_OS_SETORES = "Todos os setores";
export const AJUDA_SETOR_RESPONSAVEL = "Para qual setor é o chamado: quem vai atender (ex.: TI para computador e rede, RH para férias e holerite).";

// Opções do <SelectField> a partir da lista de departamentos da API.
export function opcoesSetor(departamentos = []) {
  return departamentos.map((d) => ({ value: d.id, label: d.nome }));
}
