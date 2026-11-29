import { CATEGORIAS_POR_SETOR } from "../../prisma/dados/categorias.js";

// Setor responsável pelo atendimento de um chamado (Ticket.departamentoId), a
// partir do tipo de problema. É o setor PARA ONDE o chamado vai, não o de quem
// abriu: problema de computador vai para a TI mesmo que quem pediu seja do RH.
//
// Usado pelos seeds para distribuir os chamados de demonstração e para dar setor
// aos chamados antigos que ficaram sem. Devolve o NOME do setor (os ids variam de
// um banco para outro) ou null quando não dá para saber.

// Categoria -> setor. Os nomes são comparados sem acento e sem maiúsculas.
// As categorias atuais vêm de prisma/dados/categorias.js (cada uma já tem o seu
// setor); os nomes antigos continuam aqui para os bancos que ainda os têm.
const SETOR_POR_CATEGORIA = {
  ...Object.fromEntries(
    Object.entries(CATEGORIAS_POR_SETOR).flatMap(([setor, categorias]) =>
      categorias.map(([nome]) => [normalizar(nome), setor])
    )
  ),
  "financeiro e pagamentos": "Financeiro",
  "departamento pessoal": "RH",
  "vendas e clientes": "Comercial",
  "entregas e estoque": "Logística",
  administrativo: "Diretoria",
};

// Palavras do título/descrição, quando a categoria não resolve. A ordem importa:
// TI vem antes ("sistema de ponto fora do ar" é problema técnico) e RH antes do
// Financeiro ("folha de pagamento" é do RH).
const REGRAS_POR_TEXTO = [
  ["TI", ["computador", "notebook", "monitor", "impressora", "teclado", "mouse", "rede", "wi-fi", "wifi", "internet", "vpn", "senha", "acesso", "sistema", "erp", "crm", "e-mail", "email", "office", "antivirus"]],
  ["RH", ["ferias", "holerite", "contracheque", "ponto", "banco de horas", "beneficio", "vale-transporte", "vale transporte", "atestado", "admissao", "folha de pagamento", "plano de saude"]],
  ["Financeiro", ["pagamento", "nota fiscal", "notas fiscais", "reembolso", "boleto", "fatura", "fornecedor", "conciliacao", "adiantamento"]],
  ["Comercial", ["proposta", "cliente", "pedido de venda", "comissao", "tabela de preco"]],
  ["Logística", ["entrega", "frete", "estoque", "expedicao", "coleta", "transportadora"]],
];

export function normalizar(texto = "") {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

function contemPalavra(texto, palavra) {
  // Palavra inteira: "rede" não pode casar com "redefinição".
  const escapada = palavra.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escapada}($|[^a-z0-9])`).test(texto);
}

// { categoria: "Hardware" | { nome }, titulo, descricao } -> "TI" | "Financeiro" | ... | null
export function setorResponsavel({ categoria, titulo = "", descricao = "" } = {}) {
  const nomeCategoria = normalizar(typeof categoria === "string" ? categoria : categoria?.nome);
  if (SETOR_POR_CATEGORIA[nomeCategoria]) return SETOR_POR_CATEGORIA[nomeCategoria];

  const texto = normalizar(`${titulo} ${descricao}`);
  for (const [setor, palavras] of REGRAS_POR_TEXTO) {
    if (palavras.some((p) => contemPalavra(texto, p))) return setor;
  }
  return null;
}
