// Categorias por setor responsável. Cada categoria pertence a um setor
// (categoria.departamentoId); a que não tem setor (cadastros antigos) vale para
// todos. Assim o Financeiro não vê "Software" e a TI não vê "Reembolso".

// Categorias que podem ser usadas num chamado do setor. Sem setor escolhido,
// todas.
export function categoriasDoSetor(categorias = [], setorId) {
  if (!setorId) return categorias;
  return categorias.filter((c) => c.departamentoId == null || String(c.departamentoId) === String(setorId));
}

// Opções do <SelectField>. Com `comSetor` o nome do setor entra no rótulo, para
// diferenciar categorias quando a lista mistura setores (filtro "Todos os setores").
export function opcoesCategoria(categorias = [], { comSetor = false } = {}) {
  return categorias.map((c) => ({
    value: c.id,
    label: comSetor && c.departamento?.nome ? `${c.nome} (${c.departamento.nome})` : c.nome,
  }));
}

// A categoria escolhida continua valendo depois de trocar o setor? Se não,
// devolve "" para limpar o campo.
export function categoriaAposTrocarSetor(categoriaId, categorias = [], setorId) {
  if (!categoriaId) return "";
  const continua = categoriasDoSetor(categorias, setorId).some((c) => String(c.id) === String(categoriaId));
  return continua ? categoriaId : "";
}

// Filtros de tela ({ departamentoId, categoriaId, ... }) depois de mudar um
// campo: trocar o setor limpa a categoria que não é dele.
export function alterarFiltroComSetor(filtros, campo, valor, categorias = []) {
  const novos = { ...filtros, [campo]: valor };
  if (campo === "departamentoId") {
    novos.categoriaId = categoriaAposTrocarSetor(filtros.categoriaId, categorias, valor);
  }
  return novos;
}
