// Artigos da base de conhecimento usados pelos seeds (seed.js,
// seed-apresentacao.js e seed-artigos.js). Os títulos e as palavras-chave batem
// com os chamados de demonstração, para a sugestão de artigos ao abrir um
// chamado ter o que mostrar.
//
// { titulo, categoria, conteudo } — `categoria` é o nome em prisma/dados/categorias.js.

import { garantirCategorias } from "./categorias.js";

const texto = (...linhas) => linhas.join("\n");

export const ARTIGOS_BASE = [
  // ---------------- TI — Hardware ----------------
  {
    titulo: "Notebook não liga: o que verificar",
    categoria: "Hardware",
    conteudo: texto(
      "Problema: ao apertar o botão de energia, o notebook não dá nenhum sinal.",
      "",
      "1. Confira se o carregador está bem encaixado no notebook e na tomada. Teste outra tomada.",
      "2. Veja se a luz do carregador ou do notebook acende.",
      "3. Segure o botão de energia por 15 segundos e solte. Depois ligue normalmente.",
      "4. Se o notebook tiver bateria removível, tire a bateria, ligue só no carregador e teste.",
      "5. Desconecte pendrives, HDs externos e o dock.",
      "",
      "Não resolveu? Abra um chamado em TI > Hardware informando o número de patrimônio do notebook."
    ),
  },
  {
    titulo: "Monitor sem imagem ou piscando",
    categoria: "Hardware",
    conteudo: texto(
      "Problema: a tela fica preta, aparece \"sem sinal\" ou a imagem pisca.",
      "",
      "1. Confira se o monitor está ligado (luz do botão acesa).",
      "2. Reencaixe o cabo de vídeo (HDMI/DisplayPort) nas duas pontas.",
      "3. Teste outro cabo ou outra entrada do monitor (botão \"Input/Source\").",
      "4. Pisca muito? Clique com o botão direito na área de trabalho > Configurações de vídeo e confira a resolução recomendada.",
      "5. Use as teclas Windows + P e escolha \"Estender\" ou \"Duplicar\".",
      "",
      "Se continuar, abra um chamado em TI > Hardware. Para pedir um segundo monitor, use a mesma categoria."
    ),
  },
  {
    titulo: "Teclado ou mouse não funcionam",
    categoria: "Hardware",
    conteudo: texto(
      "Problema: teclas falhando, travando, ou o mouse não mexe o cursor.",
      "",
      "1. Com fio: tire e coloque o cabo USB em outra porta.",
      "2. Sem fio: troque as pilhas e reconecte o receptor USB.",
      "3. Teclas falhando: vire o teclado e bata de leve para tirar sujeira entre as teclas.",
      "4. Reinicie o computador.",
      "",
      "Se não resolver, abra um chamado em TI > Hardware. O suporte tem teclados e mouses de reposição."
    ),
  },
  {
    titulo: "Computador reiniciando sozinho",
    categoria: "Hardware",
    conteudo: texto(
      "Problema: o computador desliga ou reinicia sem ninguém mandar.",
      "",
      "1. Salve o seu trabalho com frequência até o problema ser resolvido.",
      "2. Veja se as saídas de ar não estão tapadas (superaquecimento é a causa mais comum).",
      "3. Deixe o computador instalar as atualizações pendentes do Windows e reinicie.",
      "4. Anote o horário das reinicializações e o que estava fazendo.",
      "",
      "Abra um chamado em TI > Hardware com essas anotações: ajuda o técnico a achar a causa."
    ),
  },

  // ---------------- TI — Software ----------------
  {
    titulo: "Erro ao abrir o ERP",
    categoria: "Software",
    conteudo: texto(
      "Problema: o ERP não abre, fica carregando ou mostra uma mensagem de erro.",
      "",
      "1. Feche o ERP pelo Gerenciador de Tarefas (Ctrl + Shift + Esc) e abra de novo.",
      "2. Confira se a internet e a VPN (se estiver fora da empresa) estão conectadas.",
      "3. Reinicie o computador.",
      "4. Se aparecer uma mensagem, tire um print dela.",
      "",
      "Abra um chamado em TI > Software anexando o print do erro e o horário em que aconteceu."
    ),
  },
  {
    titulo: "Office pedindo ativação",
    categoria: "Software",
    conteudo: texto(
      "Problema: Word, Excel ou Outlook mostram \"Produto não licenciado\" ou pedem ativação.",
      "",
      "1. Abra o Word > Arquivo > Conta.",
      "2. Clique em \"Sair\" e depois entre de novo com o seu e-mail corporativo.",
      "3. Feche todos os programas do Office e abra novamente.",
      "",
      "Se ainda pedir ativação, abra um chamado em TI > Software. Não instale versões do Office baixadas da internet."
    ),
  },
  {
    titulo: "Como instalar o leitor de PDF",
    categoria: "Software",
    conteudo: texto(
      "Os programas homologados ficam no Portal da Empresa (Central de Software).",
      "",
      "1. Abra a Central de Software pelo menu Iniciar.",
      "2. Procure por \"Leitor de PDF\".",
      "3. Clique em \"Instalar\" e aguarde a conclusão.",
      "",
      "Programa que não está na Central precisa de aprovação: abra um chamado em TI > Software dizendo qual programa e para quê."
    ),
  },
  {
    titulo: "Antivírus bloqueando planilha ou sistema",
    categoria: "Software",
    conteudo: texto(
      "Problema: o antivírus bloqueia uma planilha com macros ou um programa do trabalho.",
      "",
      "1. Não desative o antivírus.",
      "2. Confira se o arquivo veio de uma fonte confiável (sistema da empresa ou colega conhecido).",
      "3. Anote o nome do arquivo e a mensagem do antivírus.",
      "",
      "Abra um chamado em TI > Software. O suporte analisa o arquivo e, se for seguro, libera a exceção."
    ),
  },
  {
    titulo: "Configurar a assinatura de e-mail",
    categoria: "Software",
    conteudo: texto(
      "1. No Outlook, vá em Arquivo > Opções > Email > Assinaturas.",
      "2. Clique em \"Novo\" e dê um nome para a assinatura.",
      "3. Cole o modelo padrão da empresa (disponível na intranet) e preencha nome, cargo e telefone.",
      "4. Em \"Novas mensagens\" e \"Respostas/encaminhamentos\", escolha a assinatura criada.",
      "5. Clique em OK.",
      "",
      "A assinatura sumiu ou ficou desconfigurada? Repita os passos ou abra um chamado em TI > Software."
    ),
  },

  // ---------------- TI — Rede ----------------
  {
    titulo: "Sem acesso à internet: primeiros passos",
    categoria: "Rede",
    conteudo: texto(
      "Problema: páginas não abrem e o ícone de rede mostra \"sem internet\".",
      "",
      "1. Veja se os colegas ao lado também estão sem internet. Se todos estiverem, avise a TI pelo telefone do suporte.",
      "2. Cabo: confira se o cabo de rede está encaixado no computador e na tomada de rede.",
      "3. Wi-Fi: desligue e ligue o Wi-Fi do notebook.",
      "4. Reinicie o computador.",
      "",
      "Só você sem acesso? Abra um chamado em TI > Rede informando a sua sala."
    ),
  },
  {
    titulo: "Wi-Fi caindo: como resolver",
    categoria: "Rede",
    conteudo: texto(
      "Problema: o Wi-Fi conecta e cai várias vezes.",
      "",
      "1. Use a rede corporativa (não a de visitantes).",
      "2. Clique na rede > \"Esquecer\" e conecte de novo com o seu usuário e senha.",
      "3. Aproxime-se do ponto de acesso; paredes e salas fechadas enfraquecem o sinal.",
      "4. Para reuniões longas, prefira o cabo de rede da sala.",
      "",
      "Se o problema for sempre na mesma sala, abra um chamado em TI > Rede dizendo qual é a sala."
    ),
  },
  {
    titulo: "Como conectar na VPN",
    categoria: "Rede",
    conteudo: texto(
      "A VPN é necessária para usar os sistemas da empresa fora do escritório.",
      "",
      "1. Abra o cliente de VPN pelo menu Iniciar.",
      "2. Escolha o servidor \"Matriz\".",
      "3. Entre com o mesmo usuário e senha do computador.",
      "4. Confirme o código enviado ao seu celular (autenticação em dois fatores).",
      "",
      "VPN não conecta? Confira a internet de casa, a data e hora do computador e se a senha não expirou. Persistindo, abra um chamado em TI > Rede."
    ),
  },
  {
    titulo: "Pasta de rede inacessível",
    categoria: "Rede",
    conteudo: texto(
      "Problema: a pasta compartilhada do setor não abre ou mostra \"acesso negado\".",
      "",
      "1. Confira se está conectado à rede da empresa ou à VPN.",
      "2. No Explorador de Arquivos, digite o endereço da pasta (ex.: \\\\servidor\\setor).",
      "3. \"Acesso negado\": o seu usuário pode não ter permissão. Peça ao seu gestor para autorizar.",
      "",
      "Abra um chamado em TI > Rede (pasta fora do ar) ou TI > Acessos (falta de permissão), com o endereço da pasta."
    ),
  },

  // ---------------- TI — Acessos ----------------
  {
    titulo: "Como redefinir sua senha",
    categoria: "Acessos",
    conteudo: texto(
      "1. Acesse o portal de senhas pela intranet.",
      "2. Clique em \"Esqueci minha senha\".",
      "3. Informe o seu usuário e confirme o código enviado ao seu celular ou e-mail pessoal.",
      "4. Crie uma senha nova com pelo menos 10 caracteres, letras, números e símbolos.",
      "5. Use a senha nova no computador, no e-mail e na VPN.",
      "",
      "Nunca informe a sua senha por e-mail ou telefone: a TI não pede a sua senha."
    ),
  },
  {
    titulo: "Conta bloqueada por tentativas de senha",
    categoria: "Acessos",
    conteudo: texto(
      "Problema: após errar a senha várias vezes, a conta fica bloqueada.",
      "",
      "1. Aguarde 15 minutos: o bloqueio é liberado sozinho.",
      "2. Confira se o Caps Lock não está ligado.",
      "3. Se trocou a senha recentemente, atualize-a no celular (e-mail) para ele não ficar tentando a senha antiga.",
      "",
      "Precisa do acesso já? Abra um chamado em TI > Acessos com o título \"Senha bloqueada\"."
    ),
  },
  {
    titulo: "Pedir acesso a um sistema",
    categoria: "Acessos",
    conteudo: texto(
      "Acessos a sistemas (ERP, CRM, relatórios financeiros) precisam da autorização do gestor.",
      "",
      "1. Abra um chamado em TI > Acessos.",
      "2. Informe o sistema, o módulo e o tipo de acesso (leitura ou edição).",
      "3. Peça ao seu gestor para confirmar no próprio chamado.",
      "",
      "Para novos colaboradores, o RH abre o pedido de acessos junto com a admissão."
    ),
  },

  // ---------------- TI — Impressoras ----------------
  {
    titulo: "Impressora não imprime: o que verificar",
    categoria: "Impressoras",
    conteudo: texto(
      "Problema: o documento vai para a impressora mas não sai nada.",
      "",
      "1. Veja o painel da impressora: falta de papel, papel enroscado ou toner vazio aparecem ali.",
      "2. Confira se escolheu a impressora certa do seu setor na hora de imprimir.",
      "3. No Windows, abra Configurações > Impressoras, clique na impressora > Abrir fila e cancele os documentos travados.",
      "4. Desligue a impressora por 30 segundos e ligue de novo.",
      "",
      "Se continuar, abra um chamado em TI > Impressoras com o nome da impressora (etiqueta na frente)."
    ),
  },
  {
    titulo: "Como trocar o toner da impressora",
    categoria: "Impressoras",
    conteudo: texto(
      "1. Peça o toner novo ao almoxarifado ou à TI (informe o modelo da impressora).",
      "2. Abra a tampa frontal da impressora.",
      "3. Puxe o toner vazio pela alça.",
      "4. Agite o toner novo de um lado para o outro 5 vezes e retire o lacre.",
      "5. Encaixe até ouvir um clique e feche a tampa.",
      "",
      "Devolva o toner vazio na caixa do novo para descarte correto."
    ),
  },

  // ---------------- Financeiro ----------------
  {
    titulo: "Como solicitar reembolso de despesas",
    categoria: "Reembolso",
    conteudo: texto(
      "Despesas de viagem e a serviço da empresa são reembolsadas pelo Financeiro.",
      "",
      "1. Guarde os comprovantes (nota fiscal ou recibo com CNPJ) de cada despesa.",
      "2. Abra um chamado em Financeiro > Reembolso até 30 dias depois da despesa.",
      "3. Anexe todos os comprovantes e informe o motivo da viagem ou da despesa.",
      "4. O Financeiro confere e programa o pagamento.",
      "",
      "Os reembolsos aprovados são pagos às sextas-feiras, na conta cadastrada no RH. Falta de comprovante atrasa o reembolso."
    ),
  },
  {
    titulo: "Prazo de pagamento de fornecedores",
    categoria: "Contas a pagar",
    conteudo: texto(
      "Pagamentos a fornecedores são feitos às terças e quintas-feiras.",
      "",
      "1. A nota fiscal precisa ser lançada pelo menos 3 dias úteis antes do vencimento.",
      "2. Boletos devem vir junto com a nota fiscal.",
      "3. Pagamento em atraso? Abra um chamado em Financeiro > Contas a pagar com o número da nota e o nome do fornecedor.",
      "",
      "O comprovante de pagamento pode ser pedido no mesmo chamado."
    ),
  },
  {
    titulo: "Boleto com vencimento ou valor errado",
    categoria: "Contas a pagar",
    conteudo: texto(
      "Problema: o boleto do fornecedor veio com valor ou vencimento diferente do combinado.",
      "",
      "1. Não pague o boleto.",
      "2. Peça ao fornecedor um boleto corrigido.",
      "3. Abra um chamado em Financeiro > Contas a pagar anexando o boleto errado e o corrigido.",
      "",
      "Se o vencimento já passou por erro do fornecedor, o Financeiro negocia a retirada de juros."
    ),
  },
  {
    titulo: "Como enviar nota fiscal para lançamento",
    categoria: "Nota fiscal",
    conteudo: texto(
      "1. Confira se a nota está em nome da empresa (CNPJ correto) e com o valor do pedido.",
      "2. Abra um chamado em Financeiro > Nota fiscal.",
      "3. Anexe o PDF e o XML da nota e informe o número do pedido de compra ou do contrato.",
      "",
      "Notas recebidas até o dia 25 entram no fechamento do mês."
    ),
  },
  {
    titulo: "Nota fiscal com valor divergente: o que fazer",
    categoria: "Nota fiscal",
    conteudo: texto(
      "Problema: a nota fiscal veio com valor diferente do contratado ou do pedido.",
      "",
      "1. Compare a nota com o pedido de compra ou o contrato.",
      "2. Avise o fornecedor e peça o cancelamento e a emissão de uma nota nova.",
      "3. Abra um chamado em Financeiro > Nota fiscal anexando a nota e o pedido.",
      "",
      "Notas com divergência não são pagas até a correção."
    ),
  },
  {
    titulo: "Como pedir uma compra que precisa de aprovação",
    categoria: "Compras e aquisições",
    conteudo: texto(
      "Compras de equipamentos, móveis e serviços passam pela aprovação do gestor de quem pede.",
      "",
      "1. Abra um chamado em Financeiro > Compras e aquisições.",
      "2. Descreva o item, a quantidade, o motivo e, se tiver, um orçamento.",
      "3. O chamado fica \"Aguardando aprovação\" até o seu gestor aprovar.",
      "4. Depois de aprovado, o Financeiro faz a cotação e a compra.",
      "",
      "Se o gestor rejeitar, o motivo aparece no chamado."
    ),
  },
  {
    titulo: "Como consultar um recebimento de cliente",
    categoria: "Contas a receber",
    conteudo: texto(
      "1. Abra um chamado em Financeiro > Contas a receber.",
      "2. Informe o nome do cliente, o número da nota fiscal e a data de vencimento.",
      "3. O Financeiro confirma se o pagamento entrou ou envia a cobrança ao cliente.",
      "",
      "Cliente pediu segunda via de boleto? Use o mesmo chamado."
    ),
  },

  // ---------------- RH ----------------
  {
    titulo: "Como solicitar férias",
    categoria: "Férias",
    conteudo: texto(
      "1. Combine o período com o seu gestor.",
      "2. Abra um chamado em RH > Férias com pelo menos 45 dias de antecedência.",
      "3. Informe a data de início e a quantidade de dias (as férias podem ser divididas em até 3 períodos, um deles com no mínimo 14 dias).",
      "4. O RH registra e envia o aviso e o recibo de férias por e-mail 30 dias antes.",
      "",
      "O pagamento das férias cai até 2 dias antes do início."
    ),
  },
  {
    titulo: "Como consultar o holerite",
    categoria: "Folha de pagamento",
    conteudo: texto(
      "1. Acesse o Portal do Colaborador pela intranet.",
      "2. Entre com o seu CPF e a senha do portal.",
      "3. Clique em \"Holerites\" e escolha o mês.",
      "4. Para salvar, clique em \"Baixar PDF\".",
      "",
      "Esqueceu a senha do portal? Clique em \"Esqueci minha senha\" na tela de entrada."
    ),
  },
  {
    titulo: "Desconto indevido no holerite",
    categoria: "Folha de pagamento",
    conteudo: texto(
      "Problema: o holerite veio com um desconto que você não reconhece (ex.: vale-transporte que não usa).",
      "",
      "1. Confira o código e a descrição do desconto no holerite.",
      "2. Abra um chamado em RH > Folha de pagamento informando o mês e o desconto.",
      "3. Se for erro, o valor é devolvido na folha do mês seguinte.",
      "",
      "Para cancelar um benefício e parar o desconto, use RH > Benefícios."
    ),
  },
  {
    titulo: "Ajuste de ponto esquecido",
    categoria: "Ponto",
    conteudo: texto(
      "Problema: esqueceu de registrar a entrada, a saída ou o intervalo.",
      "",
      "1. Abra um chamado em RH > Ponto no mesmo dia ou no dia seguinte.",
      "2. Informe a data e o horário que deveria ter sido registrado.",
      "3. O seu gestor confirma o horário no chamado.",
      "",
      "Ajustes fora do mês só são aceitos até o fechamento da folha (dia 20)."
    ),
  },
  {
    titulo: "Incluir dependente no plano de saúde",
    categoria: "Benefícios",
    conteudo: texto(
      "1. Abra um chamado em RH > Benefícios.",
      "2. Informe o nome do dependente e o grau de parentesco.",
      "3. Anexe os documentos: certidão de nascimento ou de casamento e CPF do dependente.",
      "4. A inclusão vale a partir do mês seguinte ao pedido.",
      "",
      "A parte do dependente é descontada em folha."
    ),
  },
  {
    titulo: "Documentos para admissão de novo colaborador",
    categoria: "Admissão e desligamento",
    conteudo: texto(
      "1. O gestor abre um chamado em RH > Admissão e desligamento com o nome, o cargo e a data de início.",
      "2. O RH envia ao novo colaborador a lista de documentos e o link do exame admissional.",
      "3. O RH pede à TI o computador e os acessos.",
      "",
      "Desligamentos seguem o mesmo caminho: o RH avisa a TI para bloquear os acessos no último dia."
    ),
  },

  // ---------------- Comercial ----------------
  {
    titulo: "Cliente bloqueado para pedido",
    categoria: "Cadastro de cliente",
    conteudo: texto(
      "Problema: o pedido de venda não é lançado porque o cadastro do cliente aparece como bloqueado.",
      "",
      "1. Confira no cadastro o motivo do bloqueio (crédito, documentação ou inatividade).",
      "2. Abra um chamado em Comercial > Cadastro de cliente com o CNPJ do cliente.",
      "3. Se for crédito, o cadastro passa pela análise do Financeiro.",
      "",
      "Liberado o cadastro, o pedido pode ser lançado normalmente."
    ),
  },
  {
    titulo: "Como pedir uma proposta comercial",
    categoria: "Propostas comerciais",
    conteudo: texto(
      "1. Abra um chamado em Comercial > Propostas comerciais.",
      "2. Informe o cliente, a cidade, os produtos e o volume estimado por mês.",
      "3. A proposta é montada com a tabela de preços em vigor e, se for o caso, desconto por volume.",
      "",
      "Propostas com desconto acima da política comercial precisam da aprovação do gerente comercial."
    ),
  },
  {
    titulo: "Pedido de venda travado no sistema",
    categoria: "Pedidos",
    conteudo: texto(
      "Problema: o pedido fica parado como \"pendente\" e não segue para o faturamento.",
      "",
      "1. Veja a mensagem do pedido: preço fora da tabela, cliente bloqueado ou estoque insuficiente.",
      "2. Corrija o que for possível (ex.: preço) e salve de novo.",
      "3. Se não souber o motivo, abra um chamado em Comercial > Pedidos com o número do pedido.",
      "",
      "Erro de sistema (tela travando, mensagem técnica) vai para TI > Software."
    ),
  },
  {
    titulo: "Como é calculada a comissão",
    categoria: "Comissões",
    conteudo: texto(
      "1. A comissão é calculada sobre as notas fiscais pagas pelo cliente no mês.",
      "2. O percentual depende da categoria do produto e da meta atingida.",
      "3. O extrato fica disponível no CRM até o dia 5 do mês seguinte.",
      "",
      "Encontrou diferença no extrato? Abra um chamado em Comercial > Comissões informando as notas."
    ),
  },

  // ---------------- Logística ----------------
  {
    titulo: "Como acompanhar uma entrega atrasada",
    categoria: "Transporte",
    conteudo: texto(
      "Problema: o cliente não recebeu a mercadoria na data prevista.",
      "",
      "1. Pegue o número da nota fiscal de venda.",
      "2. Abra um chamado em Logística > Transporte com a nota e a data prometida ao cliente.",
      "3. A Logística rastreia a carga com a transportadora e responde com a nova previsão.",
      "",
      "Urgente? Marque a prioridade Alta e diga até quando o cliente precisa."
    ),
  },
  {
    titulo: "Como pedir reposição de material de escritório",
    categoria: "Estoque",
    conteudo: texto(
      "1. Abra um chamado em Logística > Estoque.",
      "2. Liste os itens e as quantidades (papel, toner, canetas etc.).",
      "3. O material é separado no estoque e entregue no setor em até 2 dias úteis.",
      "",
      "Itens que não temos em estoque viram um pedido de compra (Financeiro > Compras e aquisições)."
    ),
  },
  {
    titulo: "Prazo de expedição de pedidos",
    categoria: "Expedição",
    conteudo: texto(
      "1. Pedidos faturados até as 14h são expedidos no mesmo dia.",
      "2. Pedidos faturados depois das 14h saem no próximo dia útil.",
      "3. Para expedição urgente, abra um chamado em Logística > Expedição com o número do pedido.",
      "",
      "A expedição não libera mercadoria sem nota fiscal emitida."
    ),
  },

  // ---------------- Diretoria ----------------
  {
    titulo: "Como reservar a sala de reuniões da diretoria",
    categoria: "Solicitações administrativas",
    conteudo: texto(
      "1. Abra um chamado em Diretoria > Solicitações administrativas.",
      "2. Informe a data, o horário, o número de participantes e se precisa de café ou projetor.",
      "3. A secretaria confirma a reserva no próprio chamado.",
      "",
      "Reservas para receber clientes têm prioridade."
    ),
  },
  {
    titulo: "Fluxo para assinatura de contratos",
    categoria: "Contratos",
    conteudo: texto(
      "1. Abra um chamado em Diretoria > Contratos com a minuta do contrato anexada.",
      "2. O jurídico revisa as cláusulas e devolve com as observações.",
      "3. Com a minuta aprovada, a diretoria assina digitalmente.",
      "4. O contrato assinado é anexado ao chamado e cadastrado em Contratos de manutenção, quando for o caso.",
      "",
      "Contratos com fornecedor novo precisam do cadastro do fornecedor feito antes."
    ),
  },
];

// Cria os artigos que ainda não existem (procura pelo título, então pode rodar
// várias vezes sem duplicar). Artigo cuja categoria não existe no banco é
// criado sem categoria.
// categoriaPorNome: { "Hardware": { id }, ... }; autorId: quem aparece como autor.
// Devolve quantos artigos foram criados.
export async function garantirArtigos(prisma, { categoriaPorNome = {}, autorId }) {
  let criados = 0;
  for (const { titulo, categoria, conteudo } of ARTIGOS_BASE) {
    if (await prisma.baseConhecimento.findFirst({ where: { titulo }, select: { id: true } })) continue;
    await prisma.baseConhecimento.create({
      data: { titulo, conteudo, categoriaId: categoriaPorNome[categoria]?.id ?? null, autorId },
    });
    criados++;
  }
  return criados;
}

// Carga completa, usada pelos seeds e pelo `npm run seed:artigos`: garante as
// categorias de cada setor que já existe no banco e cria os artigos que faltam,
// com o primeiro administrador como autor. Não apaga nem altera nada.
export async function alimentarBaseConhecimento(prisma) {
  const idPorSetor = Object.fromEntries((await prisma.departamento.findMany()).map((d) => [d.nome, d.id]));
  const categoriaPorNome = await garantirCategorias(prisma, idPorSetor);
  const autor = await prisma.usuario.findFirst({ where: { papel: "ADMIN", ativo: true }, orderBy: { id: "asc" } });
  if (!autor) throw new Error("Nenhum administrador ativo no banco para ser o autor dos artigos. Rode o seed principal antes.");
  return garantirArtigos(prisma, { categoriaPorNome, autorId: autor.id });
}
