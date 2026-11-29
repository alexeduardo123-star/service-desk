// Regras de categoria x setor responsável. Funções puras, como as outras regras
// do chamado (aprovacao.js, eventosTicket.js).
//
// Cada categoria pertence a um setor (Categoria.departamentoId). Categoria sem
// setor (as antigas, de antes dessa regra) vale para todos os setores.

function inteiroPositivo(valor) {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// `where` do Prisma para listar categorias. Com ?departamentoId=, só as daquele
// setor e as que não têm setor.
export function filtroCategorias(query = {}) {
  const departamentoId = inteiroPositivo(query.departamentoId);
  if (!departamentoId) return {};
  return { OR: [{ departamentoId }, { departamentoId: null }] };
}

// A categoria pode ser usada num chamado deste setor? Devolve a mensagem de erro
// para a API ou null quando pode seguir.
export function erroCategoriaDoSetor(categoria, departamentoId) {
  if (!categoria) return "Categoria inválida";
  const setor = inteiroPositivo(departamentoId);
  if (!categoria.departamentoId || !setor) return null;
  return categoria.departamentoId === setor ? null : "A categoria escolhida não pertence ao setor responsável";
}
