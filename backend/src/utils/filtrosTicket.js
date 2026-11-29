// Monta o `where` do Prisma para listar chamados a partir da query string.
// Usado pela listagem de chamados (lista e kanban) e pelos relatórios, assim
// os filtros se comportam igual nos dois lugares.

const STATUS_VALIDOS = ["ABERTO", "EM_ANDAMENTO", "AGUARDANDO_USUARIO", "SUSPENSO", "FECHADO"];

function inteiroPositivo(valor) {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function dataValida(valor) {
  if (!valor) return null;
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? null : d;
}

// ---- Busca (?q=) ----
// Acha o chamado pelo número ("123" ou "#123") e por palavras-chave. Cada
// palavra precisa aparecer em algum lugar do chamado (título, descrição,
// comentários, solicitante, atendente, assunto, categoria ou setor); com mais de
// uma palavra, TODAS precisam aparecer ("vpn juliana" = chamados de VPN da Juliana).

export const TAMANHO_MAXIMO_BUSCA = 100;
const MAIOR_ID = 2147483647; // INTEGER do Postgres

const contem = (termo) => ({ contains: termo, mode: "insensitive" });

function ondeAparece(termo) {
  return [
    { titulo: contem(termo) },
    { descricao: contem(termo) },
    { comentarios: { some: { mensagem: contem(termo) } } },
    { solicitante: { nome: contem(termo) } },
    { tecnico: { nome: contem(termo) } },
    { assunto: { nome: contem(termo) } },
    { categoria: { nome: contem(termo) } },
    { departamento: { nome: contem(termo) } },
  ];
}

// "#123" ou "123" -> 123. Qualquer outra coisa -> null.
export function numeroDoChamado(termo) {
  const m = /^#?(\d+)$/.exec(termo);
  if (!m) return null;
  const n = Number(m[1]);
  return n > 0 && n <= MAIOR_ID ? n : null;
}

// Palavras da busca: sem espaços extras, no máximo TAMANHO_MAXIMO_BUSCA
// caracteres, sem repetir e sem "#" sozinho.
export function termosDaBusca(q) {
  if (typeof q !== "string") return [];
  const texto = q.trim().slice(0, TAMANHO_MAXIMO_BUSCA);
  const termos = texto.split(/\s+/).filter((t) => t && t !== "#");
  return [...new Set(termos.map((t) => t.toLowerCase()))];
}

// Lista de condições (AND) para o `where` do Prisma, ou null sem busca. Um termo
// que é número também procura pelo id exato, sem deixar de procurar no texto
// (um chamado pode ter "2024" no título).
export function filtroDeBusca(q) {
  const termos = termosDaBusca(q);
  if (termos.length === 0) return null;
  return termos.map((termo) => {
    const condicoes = ondeAparece(termo.replace(/^#(?=\d)/, ""));
    const id = numeroDoChamado(termo);
    return { OR: id ? [{ id }, ...condicoes] : condicoes };
  });
}

export function montarFiltroTickets(query = {}, user) {
  const where = {};

  // Solicitante só enxerga os próprios chamados, independente dos filtros.
  if (user.papel === "SOLICITANTE") where.solicitanteId = user.id;

  if (STATUS_VALIDOS.includes(query.status)) where.status = query.status;

  const categoriaId = inteiroPositivo(query.categoriaId);
  if (categoriaId) where.categoriaId = categoriaId;

  const prioridadeId = inteiroPositivo(query.prioridadeId);
  if (prioridadeId) where.prioridadeId = prioridadeId;

  // Setor responsável pelo atendimento (Ticket.departamentoId; model Departamento).
  // Não é o setor de quem abriu: é para onde o chamado vai (TI, Financeiro, RH...).
  const departamentoId = inteiroPositivo(query.departamentoId);
  if (departamentoId) where.departamentoId = departamentoId;

  // tecnicoId=me -> meus chamados | tecnicoId=none -> sem técnico | tecnicoId=<id>
  if (query.tecnicoId === "me") where.tecnicoId = user.id;
  else if (query.tecnicoId === "none") where.tecnicoId = null;
  else if (inteiroPositivo(query.tecnicoId)) where.tecnicoId = inteiroPositivo(query.tecnicoId);

  const busca = filtroDeBusca(query.q);
  if (busca) where.AND = busca;

  // Período pela data de abertura. "ate" é inclusivo (vai até o fim do dia
  // quando vem só a data, ex.: 2026-10-27).
  const de = dataValida(query.de);
  let ate = dataValida(query.ate);
  if (ate && /^\d{4}-\d{2}-\d{2}$/.test(query.ate)) ate = new Date(ate.getTime() + 24 * 60 * 60 * 1000 - 1);
  if (de || ate) {
    where.createdAt = {};
    if (de) where.createdAt.gte = de;
    if (ate) where.createdAt.lte = ate;
  }

  return where;
}

// Ordenação da listagem. O padrão é "antigos": quem está esperando há mais
// tempo aparece primeiro. O seletor da tela manda ?ordem=recentes para inverter.
export const ORDENS_VALIDAS = ["antigos", "recentes"];

export function montarOrdenacaoTickets(query = {}) {
  const ordem = ORDENS_VALIDAS.includes(query.ordem) ? query.ordem : "antigos";
  return { ordem, orderBy: { createdAt: ordem === "recentes" ? "desc" : "asc" } };
}

// Chamado fechado não precisa de atenção, então sai da frente da fila. O Prisma
// não ordena por expressão (status é enum e a ordem dele não é a que queremos),
// então a separação é feita aqui — o sort é estável, logo a ordem por data que
// veio do banco se mantém dentro de cada grupo.
export function fechadosNoFim(tickets = []) {
  return [...tickets].sort((a, b) => Number(a.status === "FECHADO") - Number(b.status === "FECHADO"));
}
