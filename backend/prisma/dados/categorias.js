// Categorias de chamado por setor responsável. Cada setor só oferece as suas
// categorias ao abrir um chamado (não faz sentido "Software" para o Financeiro).
// Usado pelo seed.js e pelo seed-apresentacao.js, para os dois criarem as mesmas.
//
// [nome, descricao, exigeAprovacao]
export const CATEGORIAS_POR_SETOR = {
  TI: [
    ["Hardware", "Problemas com equipamentos físicos"],
    ["Software", "Problemas com sistemas e aplicativos"],
    ["Rede", "Conectividade e acesso à rede"],
    ["Acessos", "Contas, senhas e permissões"],
    ["Impressoras", "Impressão, toner e digitalização"],
  ],
  Financeiro: [
    ["Contas a pagar", "Pagamentos a fornecedores e boletos"],
    ["Contas a receber", "Cobranças e recebimentos de clientes"],
    ["Reembolso", "Reembolso de despesas e adiantamentos"],
    ["Nota fiscal", "Emissão, lançamento e correção de notas fiscais"],
    // Exemplo da aprovação do gestor: o pedido só é atendido depois que o gestor de quem pediu aprova.
    ["Compras e aquisições", "Pedidos que precisam da aprovação do gestor", true],
  ],
  RH: [
    ["Folha de pagamento", "Holerite, descontos e pagamentos"],
    ["Férias", "Programação e alteração de férias"],
    ["Ponto", "Marcações e ajustes de ponto"],
    ["Benefícios", "Plano de saúde, vale-transporte e outros benefícios"],
    ["Admissão e desligamento", "Entrada e saída de colaboradores"],
  ],
  Comercial: [
    ["Pedidos", "Lançamento e acompanhamento de pedidos de venda"],
    ["Cadastro de cliente", "Inclusão, alteração e liberação de clientes"],
    ["Propostas comerciais", "Propostas e tabelas de preço"],
    ["Comissões", "Cálculo e pagamento de comissões"],
  ],
  Logística: [
    ["Estoque", "Material em estoque e reposição"],
    ["Expedição", "Separação e envio de mercadorias"],
    ["Transporte", "Entregas, fretes e transportadoras"],
  ],
  Diretoria: [
    ["Solicitações administrativas", "Salas, agendas e assuntos da diretoria"],
    ["Contratos", "Assinatura e renovação de contratos"],
  ],
};

// Nome da categoria -> nome do setor ("Reembolso" -> "Financeiro").
export function setorDaCategoria(nomeCategoria) {
  for (const [setor, categorias] of Object.entries(CATEGORIAS_POR_SETOR)) {
    if (categorias.some(([nome]) => nome === nomeCategoria)) return setor;
  }
  return null;
}

// Cria as categorias que ainda não existem (procura pelo nome dentro do setor,
// então pode rodar várias vezes sem duplicar). Setor que não existe no banco é
// pulado. idPorSetor: { TI: 1, Financeiro: 2, ... }.
// Devolve { "Hardware": categoria, "Reembolso": categoria, ... }.
export async function garantirCategorias(prisma, idPorSetor) {
  const porNome = {};
  for (const [setor, categorias] of Object.entries(CATEGORIAS_POR_SETOR)) {
    const departamentoId = idPorSetor[setor];
    if (!departamentoId) continue;
    for (const [nome, descricao, exigeAprovacao = false] of categorias) {
      porNome[nome] =
        (await prisma.categoria.findFirst({ where: { nome, departamentoId } })) ??
        (await prisma.categoria.create({ data: { nome, descricao, exigeAprovacao, departamentoId } }));
    }
  }
  return porNome;
}
