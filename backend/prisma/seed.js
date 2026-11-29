import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { setorResponsavel } from "../src/utils/setorResponsavel.js";
import { garantirCategorias } from "./dados/categorias.js";
import { garantirArtigos } from "./dados/artigosBase.js";

const prisma = new PrismaClient();

// Ids fixados manualmente (upsert por id) deixam a sequence do Postgres para
// trás; realinha para que os próximos INSERTs (seed ou API) não colidam.
async function realinharSequencias() {
  for (const tabela of ["departamentos", "categorias", "prioridades"]) {
    await prisma.$executeRawUnsafe(
      `SELECT setval(pg_get_serial_sequence('${tabela}', 'id'), COALESCE((SELECT MAX(id) FROM ${tabela}), 1))`
    );
  }
}

async function buscarOuCriar(model, nome, data) {
  return (await prisma[model].findFirst({ where: { nome } })) ?? prisma[model].create({ data: { nome, ...data } });
}

async function main() {
  const departamentoTI = await prisma.departamento.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, nome: "TI", descricao: "Tecnologia da Informação" },
  });
  const departamentoFinanceiro = await prisma.departamento.upsert({
    where: { id: 2 },
    update: {},
    create: { id: 2, nome: "Financeiro", descricao: "Setor financeiro" },
  });

  const categoriaHardware = await prisma.categoria.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, nome: "Hardware", descricao: "Problemas com equipamentos físicos", departamentoId: departamentoTI.id },
  });
  await prisma.categoria.upsert({
    where: { id: 2 },
    update: {},
    create: { id: 2, nome: "Software", descricao: "Problemas com sistemas e aplicativos", departamentoId: departamentoTI.id },
  });
  await prisma.categoria.upsert({
    where: { id: 3 },
    update: {},
    create: { id: 3, nome: "Rede", descricao: "Conectividade e acesso à rede", departamentoId: departamentoTI.id },
  });

  // Categoria que exige aprovação do gestor (exemplo da atividade de aprovação).
  await prisma.categoria.upsert({
    where: { id: 4 },
    update: {},
    create: {
      id: 4,
      nome: "Compras e aquisições",
      descricao: "Pedidos que precisam da aprovação do gestor",
      exigeAprovacao: true,
      departamentoId: departamentoFinanceiro.id,
    },
  });

  await prisma.prioridade.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, nome: "Baixa", nivel: 1, slaHoras: 72 },
  });
  const prioridadeMedia = await prisma.prioridade.upsert({
    where: { id: 2 },
    update: {},
    create: { id: 2, nome: "Média", nivel: 2, slaHoras: 24 },
  });
  await prisma.prioridade.upsert({
    where: { id: 3 },
    update: {},
    create: { id: 3, nome: "Alta", nivel: 3, slaHoras: 8 },
  });
  await prisma.prioridade.upsert({
    where: { id: 4 },
    update: {},
    create: { id: 4, nome: "Urgente", nivel: 4, slaHoras: 2 },
  });

  // Setores e categorias além dos fixos acima: buscados pelo nome (o
  // seed:apresentacao cria os mesmos), depois de realinhar as sequences.
  await realinharSequencias();
  const departamentoRH = await buscarOuCriar("departamento", "RH", { descricao: "Recursos Humanos" });
  await buscarOuCriar("departamento", "Comercial", { descricao: "Vendas e relacionamento com clientes" });
  await buscarOuCriar("departamento", "Logística", { descricao: "Estoque, expedição e transporte" });
  await buscarOuCriar("departamento", "Diretoria", { descricao: "Diretoria e administração" });

  // Setor responsável pelo atendimento -> id, a partir do tipo de problema.
  const idPorSetor = Object.fromEntries((await prisma.departamento.findMany()).map((d) => [d.nome, d.id]));

  // Categorias de cada setor (prisma/dados/categorias.js): o Financeiro tem
  // "Reembolso", "Nota fiscal"...; a TI tem "Hardware", "Rede"... Não duplica.
  const categoriaPorNome = await garantirCategorias(prisma, idPorSetor);
  const setorDoProblema = (problema) => idPorSetor[setorResponsavel(problema) ?? "TI"] ?? departamentoTI.id;

  const senhaHash = await bcrypt.hash("123456", 10);

  const admin = await prisma.usuario.upsert({
    where: { email: "admin@servicedesk.com" },
    update: {},
    create: { nome: "Administrador", email: "admin@servicedesk.com", senhaHash, papel: "ADMIN", departamentoId: departamentoTI.id },
  });
  const tecnico = await prisma.usuario.upsert({
    where: { email: "tecnico@servicedesk.com" },
    update: {},
    create: { nome: "Técnico Suporte", email: "tecnico@servicedesk.com", senhaHash, papel: "TECNICO", departamentoId: departamentoTI.id },
  });
  await prisma.usuario.upsert({
    where: { email: "gestor@servicedesk.com" },
    update: {},
    create: { nome: "Gestor da Área", email: "gestor@servicedesk.com", senhaHash, papel: "GESTOR", departamentoId: departamentoFinanceiro.id },
  });
  const solicitante = await prisma.usuario.upsert({
    where: { email: "usuario@servicedesk.com" },
    update: {},
    create: { nome: "Usuário Solicitante", email: "usuario@servicedesk.com", senhaHash, papel: "SOLICITANTE", departamentoId: departamentoFinanceiro.id },
  });

  const equipamento = await prisma.equipamento.upsert({
    where: { numeroSerie: "NB-0001" },
    update: {},
    create: { nome: "Notebook Dell Latitude", tipo: "Notebook", numeroSerie: "NB-0001", usuarioId: solicitante.id, departamentoId: departamentoFinanceiro.id },
  });

  // Ticket e artigo não têm campo único para upsert; só cria na primeira
  // execução para o seed poder rodar de novo sem duplicar.
  if ((await prisma.ticket.count()) === 0) {
    await prisma.ticket.create({
      data: {
        titulo: "Notebook não liga",
        descricao: "Ao pressionar o botão de energia nada acontece.",
        solicitanteId: solicitante.id,
        categoriaId: categoriaHardware.id,
        prioridadeId: prioridadeMedia.id,
        equipamentoId: equipamento.id,
        // Setor que ATENDE (problema de computador -> TI), não o de quem abriu.
        departamentoId: setorDoProblema({ categoria: categoriaHardware, titulo: "Notebook não liga" }),
      },
    });
  }

  // Base de conhecimento: artigos de todos os setores (prisma/dados/artigosBase.js).
  // Só cria os que faltam (pelo título), então não duplica em seeds seguintes.
  const artigosCriados = await garantirArtigos(prisma, { categoriaPorNome, autorId: admin.id });
  if (artigosCriados > 0) console.log(`Base de conhecimento: ${artigosCriados} artigo(s) criado(s).`);

  // Dados de demonstração para o dashboard e os relatórios terem o que mostrar:
  // ~36 chamados espalhados pelos últimos 30 dias. Gerador pseudoaleatório com
  // semente fixa para o resultado ser sempre o mesmo, e só roda se o banco
  // ainda tem poucos chamados (não duplica em seeds seguintes).
  if ((await prisma.ticket.count()) < 5) {
    const tecnicoRedes = await prisma.usuario.upsert({
      where: { email: "redes@servicedesk.com" },
      update: {},
      create: { nome: "Técnico Redes", email: "redes@servicedesk.com", senhaHash, papel: "TECNICO", departamentoId: departamentoTI.id },
    });
    const solicitanteRh = await prisma.usuario.upsert({
      where: { email: "rh@servicedesk.com" },
      update: {},
      create: { nome: "Maria do RH", email: "rh@servicedesk.com", senhaHash, papel: "SOLICITANTE", departamentoId: departamentoRH.id },
    });

    const prioridades = await prisma.prioridade.findMany();
    const tecnicos = [tecnico, tecnicoRedes];
    const solicitantes = [solicitante, solicitanteRh];

    // Tipos de problema por categoria. O setor de cada chamado é o setor da
    // categoria (Reembolso -> Financeiro, Férias -> RH, Rede -> TI). Assim todo
    // setor tem chamado para filtrar.
    const TITULOS = {
      Hardware: ["Monitor sem imagem", "Teclado com teclas travando", "Mouse não funciona", "Computador reiniciando sozinho"],
      Software: ["Erro ao abrir o ERP", "Office pede ativação", "Antivírus bloqueando sistema", "Instalar leitor de PDF", "Sistema de ponto fora do ar"],
      Rede: ["Sem acesso à internet", "Wi-Fi caindo toda hora", "VPN não conecta", "Pasta de rede inacessível", "Ponto de rede sem sinal"],
      Impressoras: ["Impressora não imprime", "Toner da impressora acabou"],
      "Contas a pagar": ["Pagamento de fornecedor em atraso", "Boleto com vencimento errado"],
      "Nota fiscal": ["Nota fiscal com valor divergente"],
      Reembolso: ["Reembolso de despesa de viagem"],
      Férias: ["Solicitação de férias"],
      "Folha de pagamento": ["Holerite com desconto indevido"],
      Ponto: ["Ajuste de ponto"],
      Benefícios: ["Inclusão de dependente no plano de saúde"],
      Pedidos: ["Pedido de venda travado no sistema"],
      Transporte: ["Entrega atrasada para cliente"],
      Estoque: ["Reposição de material de escritório"],
    };
    const categorias = Object.keys(TITULOS).map((nome) => categoriaPorNome[nome]).filter(Boolean);

    let semente = 42;
    const aleatorio = () => {
      semente = (semente * 1664525 + 1013904223) % 4294967296;
      return semente / 4294967296;
    };
    const sortear = (lista) => lista[Math.floor(aleatorio() * lista.length)];

    const HORA = 60 * 60 * 1000;
    const agora = Date.now();

    for (let i = 0; i < 36; i++) {
      const categoria = sortear(categorias);
      const prioridade = sortear(prioridades);
      const diasAtras = Math.floor(aleatorio() * 30);
      const criadoEm = new Date(agora - diasAtras * 24 * HORA - Math.floor(aleatorio() * 10 * HORA));

      // Chamados antigos tendem a estar fechados; os recentes ficam abertos/em andamento.
      const sorteio = aleatorio();
      let status = "ABERTO";
      if (diasAtras > 3) status = sorteio < 0.7 ? "FECHADO" : sorteio < 0.9 ? "EM_ANDAMENTO" : "ABERTO";
      else status = sorteio < 0.25 ? "FECHADO" : sorteio < 0.65 ? "EM_ANDAMENTO" : "ABERTO";

      let fechadoEm = null;
      if (status === "FECHADO") {
        // Tempo de resolução entre 30% e 160% do SLA: alguns estouram o prazo.
        fechadoEm = new Date(criadoEm.getTime() + prioridade.slaHoras * HORA * (0.3 + aleatorio() * 1.3));
        if (fechadoEm.getTime() > agora) {
          status = "EM_ANDAMENTO";
          fechadoEm = null;
        }
      }

      const tecnicoDoChamado = status === "ABERTO" ? null : sortear(tecnicos);
      const solicitanteDoChamado = sortear(solicitantes);
      const titulo = sortear(TITULOS[categoria.nome]);

      const ticket = await prisma.ticket.create({
        data: {
          titulo,
          descricao: `${titulo}. Chamado de demonstração gerado pelo seed.`,
          status,
          solicitanteId: solicitanteDoChamado.id,
          departamentoId: categoria.departamentoId ?? setorDoProblema({ categoria, titulo }),
          tecnicoId: tecnicoDoChamado?.id ?? null,
          categoriaId: categoria.id,
          prioridadeId: prioridade.id,
          createdAt: criadoEm,
          closedAt: fechadoEm,
        },
      });

      if (tecnicoDoChamado) {
        await prisma.comentario.createMany({
          data: [
            { ticketId: ticket.id, usuarioId: tecnicoDoChamado.id, mensagem: "Chamado assumido, estou analisando.", createdAt: new Date(criadoEm.getTime() + HORA) },
            { ticketId: ticket.id, usuarioId: solicitanteDoChamado.id, mensagem: "Obrigado, fico no aguardo.", createdAt: new Date(criadoEm.getTime() + 2 * HORA) },
          ],
        });
      }
    }
  }

  if ((await prisma.notificacao.count()) === 0) {
    await prisma.notificacao.createMany({
      data: [admin, tecnico, solicitante].map((u) => ({
        usuarioId: u.id,
        tipo: "SISTEMA",
        titulo: "Bem-vindo ao Service Desk",
        mensagem: "Aqui você acompanha avisos sobre os seus chamados. Ajuste o que quer receber em Configurações.",
      })),
    });
  }

  // Catálogo de serviços e assuntos, com formulários de exemplo vinculados.
  if ((await prisma.servico.count()) === 0) {
    const formAcesso = await prisma.formulario.create({
      data: {
        nome: "Solicitação de acesso",
        descricao: "Dados necessários para liberar acesso a um sistema",
        campos: {
          create: [
            { rotulo: "Sistema", tipo: "SELECAO", obrigatorio: true, opcoes: ["ERP", "CRM", "E-mail", "VPN"], ordem: 0 },
            { rotulo: "Perfil de acesso desejado", tipo: "TEXTO", obrigatorio: true, ordem: 1 },
            { rotulo: "Justificativa", tipo: "TEXTO_LONGO", obrigatorio: true, ordem: 2 },
          ],
        },
      },
    });
    const formEquipamento = await prisma.formulario.create({
      data: {
        nome: "Problema em equipamento",
        campos: {
          create: [
            { rotulo: "Patrimônio / nº de série", tipo: "TEXTO", obrigatorio: true, ordem: 0 },
            { rotulo: "Desde quando ocorre?", tipo: "DATA", ordem: 1 },
            { rotulo: "O equipamento liga?", tipo: "CHECKBOX", ordem: 2 },
          ],
        },
      },
    });

    await prisma.servico.create({
      data: {
        nome: "Acessos e permissões",
        descricao: "Criação e liberação de acessos a sistemas",
        assuntos: {
          create: [
            { nome: "Novo acesso a sistema", formularioId: formAcesso.id, prioridadeId: prioridadeMedia.id },
            { nome: "Redefinição de senha", prioridadeId: 1 },
          ],
        },
      },
    });
    await prisma.servico.create({
      data: {
        nome: "Suporte a equipamentos",
        descricao: "Computadores, impressoras e periféricos",
        assuntos: {
          create: [
            { nome: "Computador com defeito", formularioId: formEquipamento.id, prioridadeId: 3 },
            { nome: "Impressora não imprime", formularioId: formEquipamento.id, prioridadeId: prioridadeMedia.id },
          ],
        },
      },
    });
  }

  // Assuntos cadastrados antes de existir prioridade no assunto ficam com a
  // prioridade Média, até alguém ajustar na tela. Só preenche o que está vazio.
  const assuntosSemPrioridade = await prisma.assunto.updateMany({
    where: { prioridadeId: null },
    data: { prioridadeId: prioridadeMedia.id },
  });
  if (assuntosSemPrioridade.count > 0) {
    console.log(`Prioridade Média definida em ${assuntosSemPrioridade.count} assunto(s) que estavam sem prioridade.`);
  }

  // Chamados criados antes do campo de setor existir ficam com o setor que
  // ATENDE aquele tipo de problema (não com o setor de quem abriu). Só preenche
  // o que está vazio: rodar de novo não muda nada e não sobrescreve setor
  // escolhido na tela.
  const semSetor = await prisma.ticket.findMany({
    where: { departamentoId: null },
    select: { id: true, titulo: true, descricao: true, categoria: { select: { nome: true } } },
  });
  for (const t of semSetor) {
    await prisma.ticket.update({ where: { id: t.id }, data: { departamentoId: setorDoProblema(t) } });
  }
  if (semSetor.length > 0) console.log(`Setor responsável preenchido em ${semSetor.length} chamado(s) que estavam sem setor.`);

  await realinharSequencias();

  console.log("Seed concluído. Usuários de teste (senha para todos: 123456):");
  console.log(`  ADMIN:       ${admin.email}`);
  console.log(`  TECNICO:     ${tecnico.email}`);
  console.log(`  SOLICITANTE: ${solicitante.email}`);
  console.log(`  (demo)       redes@servicedesk.com e rh@servicedesk.com`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
