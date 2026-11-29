# Service Desk — Backend (API)

Sistema de chamados/tickets de suporte técnico. Esta pasta é a API
(Node.js + Express + PostgreSQL); o front-end (React + Vite) fica em
`../frontend/` deste mesmo repositório.

## Arquitetura cliente-servidor

```
┌────────────────────┐        HTTP/JSON        ┌──────────────────────┐        SQL        ┌──────────────┐
│  React (Vite)       │  ───────────────────▶  │  Express API          │  ───────────────▶ │  PostgreSQL   │
│  http://localhost:5173 │  ◀───────────────────  │  http://localhost:3000 │  ◀─────────────── │  porta 5432   │
└────────────────────┘        axios + JWT        └──────────────────────┘      Prisma        └──────────────┘
```

Front-end e back-end são dois processos Node separados, em portas
diferentes, mesmo em desenvolvimento — por isso o CORS precisa ser resolvido
explicitamente no backend (ver seção própria abaixo).

## Portas

| Serviço              | Porta |
|-----------------------|-------|
| Backend (Express)     | 3000  |
| Frontend (Vite dev)   | 5173  |
| PostgreSQL            | 5432  |

Antes de subir os serviços, verifique se as portas estão livres:

```bash
# Windows
netstat -ano | findstr :3000
netstat -ano | findstr :5173
netstat -ano | findstr :5432

# Mac/Linux (e WSL)
lsof -i :3000
lsof -i :5173
lsof -i :5432
```

## Como rodar localmente

> **Atalho:** na raiz do repositório, `npm run setup` faz os passos 1 e 2
> sozinho usando o PostgreSQL do `docker-compose.yml` (precisa só do Docker
> Desktop aberto). Ver o [README principal](../README.md). Os passos abaixo
> são o caminho manual, com o PostgreSQL instalado na máquina.

### 1. Banco de dados (PostgreSQL)

```bash
sudo apt update && sudo apt install -y postgresql postgresql-contrib
sudo service postgresql start   # WSL não usa systemd por padrão
sudo -u postgres psql -c "CREATE USER servicedesk_user WITH PASSWORD 'servicedesk_pw';"
sudo -u postgres psql -c "CREATE DATABASE servicedesk OWNER servicedesk_user;"
sudo -u postgres psql -c "ALTER USER servicedesk_user CREATEDB;" # necessário p/ shadow db do Prisma Migrate
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # ajuste DATABASE_URL/JWT_SECRET se necessário
npx prisma migrate dev      # cria as tabelas
node prisma/seed.js         # popula usuários/categorias/prioridades de teste
npm run seed:artigos        # (opcional) alimenta a base de conhecimento num banco que já existe
npm run dev                 # nodemon server.js, porta 3000
```

Alternativas ao `prisma migrate dev`, entregues para fins de avaliação da
disciplina (a API em si continua rodando sobre o Prisma Client):

- **SQL puro**: `psql -U servicedesk_user -d servicedesk -f sql/schema.sql`
  cria as tabelas diretamente, sem ORM.
- **Sequelize CLI**: `npx sequelize-cli db:migrate` cria as mesmas tabelas via
  `migrations/` (ver seção própria abaixo).

As três formas (Prisma Migrate, SQL puro, Sequelize CLI) resultam num schema
equivalente — validado comparando o `pg_dump --schema-only` de bancos de
teste criados por cada uma.

Usuários de teste (senha `123456` para todos):
- `admin@servicedesk.com` (ADMIN)
- `tecnico@servicedesk.com` (TECNICO)
- `gestor@servicedesk.com` (GESTOR)
- `usuario@servicedesk.com` (SOLICITANTE)

### 3. Frontend

```bash
cd ../frontend
npm install
npm run dev                 # vite, porta 5173
```

Acesse `http://localhost:5173`.

## Banco de dados / ORM: por que Prisma

Optou-se por **Prisma** (sobre `pg` puro ou Sequelize) porque:
- o `schema.prisma` descreve as 8 entidades e seus relacionamentos em um
  único arquivo declarativo, mais rápido de revisar do que 8 conjuntos de
  queries manuais;
- `prisma migrate dev` gera e versiona as migrations automaticamente;
- o client gerado é type-safe e evita SQL manual repetitivo nos 8 CRUDs.

Como contrapartida — e para deixar explícito o modelo relacional em SQL puro,
que é o formato pedido na disciplina — o arquivo `sql/schema.sql` traz o
`CREATE TABLE` equivalente de cada tabela, independente do Prisma.

## Sequelize CLI (migrations — pedido pelo professor)

A API continua rodando sobre o **Prisma Client** (controllers, queries,
`server.js`) — o Sequelize aqui entra só como ferramenta de migrations,
demonstrando as mesmas 8 tabelas + os 2 ALTER TABLE de `usuarios`
(verificação de email e recuperação de senha) no formato do `sequelize-cli`,
sem duplicar a camada de acesso a dados da aplicação.

> ⚠️ **Não rode isso contra o banco `servicedesk` que a API usa.** Use os
> scripts `sequelize:demo:*` abaixo — eles já apontam pro banco separado
> `servicedesk_sequelize`, sem precisar passar `DATABASE_URL` na mão:
>
> ```bash
> sudo -u postgres createdb servicedesk_sequelize -O servicedesk_user  # só na primeira vez
> cd backend
> npm run sequelize:demo:migrate   # aplica as 3 migrations
> npm run sequelize:demo:status    # lista o que já rodou
> npm run sequelize:demo:undo      # reverte tudo
> ```
>
> `npm run sequelize:migrate` (sem `:demo`) usa o `DATABASE_URL` do `.env` —
> ou seja, o banco real da API — **de propósito não deve ser usado** aqui;
> se rodar assim, a migration inicial barra sozinha com um erro claro (ver
> abaixo). **Cuidado**: `queryInterface.createTable` do
> Sequelize gera `CREATE TABLE IF NOT EXISTS`, então se as tabelas já
> existirem (caso do banco real, criado pelo Prisma) ele **não dá erro** —
> ignora a criação silenciosamente e segue pros próximos passos da migration
> (índices, `ADD COLUMN`), que aí sim executam de verdade contra as tabelas
> reais. A migration inicial (`migrations/20260812224822-*.cjs`) tem uma
> trava no início (`tableExists("departamentos")`) que barra a execução com
> um erro claro se detectar que já existe schema no banco alvo — mas só
> funciona se você começar por ela; rodar `db:migrate` a partir de um estado
> onde só a migration 1 já foi (erroneamente) marcada como aplicada pula
> essa trava. Se acontecer de novo: `DROP TABLE "SequelizeMeta";` no banco
> real e confira `\d tickets`/`\d usuarios` no psql — se sobrou algum índice
> extra (`idx_tickets_*`, `idx_comentarios_ticket`) ou coluna que não devia,
> derruba com `DROP INDEX`/`ALTER TABLE ... DROP COLUMN`.

- Usa a mesma `DATABASE_URL` do `.env` (ver `config/config.cjs`) quando
  apontada pra um banco próprio como acima — não precisa configurar
  credenciais separadas, só o nome do banco.
- `migrations/` tem uma migration por migration do Prisma (mesmo timestamp no
  nome, pra ficar fácil de comparar uma com a outra):
  `20260812224822` (schema inicial) → `20260831201500` (verificação de email)
  → `20260831223923` (recuperação de senha).
- Diferenças esperadas em relação ao schema do Prisma (cosméticas, não
  afetam a estrutura): o Sequelize cria um tipo ENUM por coluna
  (`enum_usuarios_papel`, `enum_tickets_status`) em vez de tipos nomeados
  compartilhados (`PapelUsuario`, `StatusTicket`), usa `TIMESTAMP WITH TIME
  ZONE` em vez de `TIMESTAMP(3)`, e nomeia as constraints de forma diferente.
  Validado rodando as migrations num banco de teste à parte e comparando o
  `pg_dump --schema-only` com o gerado pelo Prisma.
- Não há `models/` — como só as migrations foram pedidas, não existe uma
  segunda camada Sequelize de acesso a dados coexistindo com o Prisma Client.

## Autenticação (JWT)

- `POST /auth/login` e `POST /auth/registro` (público) retornam um token JWT
  contendo `{ id, nome, papel }`. Qualquer pessoa pode se cadastrar por
  `/auth/registro` (perfil `SOLICITANTE` por padrão).
- O front envia esse token em `Authorization: Bearer <token>` (interceptor do
  axios em `../frontend/src/services/api.js`).
- `src/middlewares/auth.js` expõe `authMiddleware` (valida o token) e
  `requireRole(...papeis)` (autorização por perfil: `ADMIN`, `TECNICO`,
  `SOLICITANTE`), aplicados nas rotas de cada recurso.

### Recuperação de senha (esqueci minha senha)

- `POST /auth/esqueci-senha` `{ email }` (público): se o email existir e
  estiver ativo, gera um código numérico de 6 dígitos, salva o hash dele
  (`usuarios.resetTokenHash`/`resetTokenExpiresAt`, expira em 15 min) e envia
  por email via `src/utils/mailer.js`. Sempre responde com a mesma mensagem
  genérica, exista ou não o email, para não revelar quais contas estão
  cadastradas.
- `POST /auth/redefinir-senha` `{ email, codigo, novaSenha }` (público):
  valida o código (compara hash) e a expiração, e caso válido atualiza
  `senhaHash` e limpa o token.
- Envio de email: configurável via `SMTP_HOST`/`SMTP_PORT`/`SMTP_SECURE`/
  `SMTP_USER`/`SMTP_PASS`/`SMTP_FROM` no `.env` (exemplos de Gmail e Outlook em
  `.env.example`). **Sem `SMTP_HOST` o email NÃO é enviado: ele é apenas impresso
  no console do backend** (modo desenvolvimento). Ao subir, o servidor testa a
  conexão SMTP e avisa no log se algo estiver errado. Se o envio falhar, o
  cadastro/recuperação não quebra: o erro vai para o log e o usuário pode pedir
  um novo código. Os avisos de chamado por email só saem para quem ligar
  "Receber por email" em Configurações > Notificações.

## Como o CORS funciona aqui

Como o front (porta 5173) e o back (porta 3000) são origens diferentes, o
navegador bloquearia as requisições por padrão. A solução está **no
backend** (`src/app.js`), não em proxy ou extensão de navegador:

```js
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
```

`CORS_ORIGIN` no `.env` aponta explicitamente para `http://localhost:5173`.
Em produção, esse valor muda para o domínio real do front.

## Rotas principais

```
POST   /auth/login | /auth/registro | /auth/esqueci-senha | /auth/redefinir-senha
GET    /usuarios/me
GET|POST|PUT|DELETE  /usuarios | /departamentos | /categorias | /prioridades | /equipamentos
GET|POST|PUT|DELETE  /tickets
PATCH  /tickets/:id/status | /tickets/:id/atribuir
GET|POST|PUT|DELETE  /tickets/:id/comentarios
GET|POST|PUT|DELETE  /base-conhecimento
```

## Endpoints de configurações, notificações, dashboard e relatórios

Todos exigem o token JWT (`Authorization: Bearer <token>`).

| Método e rota | Quem | O que faz |
|---------------|------|-----------|
| `GET` / `PUT /configuracoes/me` | logado | lê / salva as preferências do próprio usuário (fuso, itens por página, avisos) |
| `PUT /usuarios/me` | logado | atualiza o próprio perfil (nome, telefone, cargo) |
| `PUT /usuarios/me/senha` | logado | troca a própria senha (exige a senha atual) |
| `GET /notificacoes` | logado | lista as notificações do usuário (`?lida=true\|false` filtra) |
| `GET /notificacoes/nao-lidas/contagem` | logado | contador usado pelo sino |
| `PATCH /notificacoes/:id/lida` | logado | marca como lida / não lida |
| `PATCH /notificacoes/ler-todas` | logado | marca todas como lidas |
| `DELETE /notificacoes/:id` \| `/notificacoes/lidas` | logado | exclui uma / todas as já lidas |
| `POST /notificacoes` | admin | envia um comunicado |
| `GET /dashboard?dias=14` | logado | indicadores e séries dos gráficos (solicitante vê só os próprios chamados) |
| `GET /tickets` | logado | aceita `status`, `categoriaId`, `prioridadeId`, `tecnicoId` (`me`, `none` ou id), `q`, `de` e `ate` |
| `GET /relatorios/chamados` | admin, técnico | relatório de chamados com resumo e linhas (mesmos filtros de `/tickets`; limite de 5000 linhas) |
| `GET` \| `POST /relatorios/salvos` | admin, técnico | lista / cria filtros salvos de relatório |
| `GET` \| `PUT` \| `DELETE /relatorios/salvos/:id` | admin, técnico | cada usuário só acessa os próprios relatórios salvos |

**Notificações automáticas.** O backend cria as notificações sozinho nos
eventos do chamado: abertura (avisa admins e técnicos), atribuição (avisa o
técnico), mudança de status e novo comentário (avisam o solicitante e o
técnico, nunca quem fez a ação). Antes de gravar, `utils/notificar.js`
consulta as preferências do destinatário e descarta o que ele desligou.

**Migrations.** As tabelas novas (`configuracoes_usuario`, `notificacoes`,
`relatorios_salvos`) existem nas migrations do Prisma, nas do Sequelize
(`migrations/*.cjs`) e em `sql/schema.sql`, mantidas iguais.

## Produção (documentação — não implementado neste repositório)

**PM2** mantém o processo Node vivo, reiniciando em caso de crash:

```bash
npm install -g pm2
pm2 start server.js --name servicedesk-api
pm2 list
pm2 logs servicedesk-api
pm2 restart servicedesk-api
```

**Nginx** como proxy reverso na frente do PM2, servindo o build estático do
React e terminando SSL:

```nginx
server {
    listen 443 ssl;
    server_name servicedesk.exemplo.com;

    root /var/www/servicedesk-frontend/dist;   # build do `npm run build`
    try_files $uri /index.html;                # SPA fallback

    location /api/ {
        proxy_pass http://localhost:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Por que não expor a porta 3000 diretamente: o Nginx centraliza TLS/SSL (o
Node não precisa lidar com certificados), serve o front estático com
cache/gzip mais eficiente que o Express, expõe só as portas 80/443 ao
público — escondendo a topologia interna — e permite trocar/escalar a API
por trás do mesmo domínio sem o cliente perceber.

## Fornecedores e contratos de manutenção

O módulo de fornecedores está disponível em `/fornecedores` e é restrito ao perfil `ADMIN`. O CRUD de contratos de manutenção fica em `/contratos`, disponível para `ADMIN` e `TECNICO` (exclusão somente `ADMIN`). Os contratos relacionam um fornecedor a um equipamento e registram período de vigência, valor e situação.

Após atualizar o código, aplique as migrations do Prisma e gere o client:

```bash
npx prisma migrate deploy
npx prisma generate
```

Para ambiente local de desenvolvimento com migration nova, use `npx prisma migrate dev` no lugar de `migrate deploy`.

## Serviços, assuntos e formulários

O catálogo de atendimento é organizado em **serviços** (`/servicos`), cada um com vários **assuntos** (`/assuntos`). Um assunto pode ter um **formulário** (`/formularios`) vinculado, com os campos extras que o solicitante deve preencher ao abrir um chamado daquele assunto.

- Leitura (`GET`) liberada para qualquer usuário logado; criação, edição e exclusão somente `ADMIN`.
- `GET /assuntos?servicoId=1` lista só os assuntos de um serviço; `GET /assuntos/:id` já devolve o formulário com os campos em ordem.
- Campos do formulário: `TEXTO`, `TEXTO_LONGO`, `NUMERO`, `DATA`, `SELECAO` (exige pelo menos 2 opções) e `CHECKBOX`. Ao editar, a lista de campos enviada substitui a anterior.
- Não é possível excluir um serviço que tenha assuntos nem um formulário vinculado a algum assunto (retorna `409`).
- **Atendente responsável**: o assunto pode ter um `responsavelId` (técnico ou administrador ativo). O chamado aberto com esse assunto já nasce atribuído a ele, em andamento, e ele é avisado. Se a categoria exige aprovação do gestor, o chamado é atribuído mas fica `ABERTO` até a decisão. Sem responsável (ou com responsável inativo), o chamado segue para a fila da equipe.
- `GET /usuarios/atendentes` lista técnicos e administradores ativos (`id`, `nome`, `papel`) para quem tem `cadastros.gerenciar` ou `tickets.tratar`, sem precisar gerenciar usuários.


## Agenda

Calendário com os **prazos de SLA** dos chamados em aberto (abertura + horas da prioridade; fechados, suspensos e rejeitados não entram) e os **atendimentos agendados** por atendente (tabela `agendamentos`, opcionalmente ligados a um chamado).

| Rota | Permissão | Descrição |
|---|---|---|
| `GET /agenda?inicio=&fim=&atendenteId=` | `agenda.ver` | `{ prazos, agendamentos }` do período (máx. 62 dias); `atendenteId` filtra os dois |
| `POST /agenda` | `agenda.gerenciar` | agenda um atendimento (sem `atendenteId`, é para quem está logado) |
| `PUT /agenda/:id` | `agenda.gerenciar` | altera um atendimento |
| `DELETE /agenda/:id` | `agenda.gerenciar` | cancela um atendimento |

- Só o próprio atendente mexe nos seus atendimentos; `agenda.todos` (padrão: gestor e administrador) permite agendar/alterar/cancelar os de qualquer atendente.
- O atendente precisa estar ativo e ser técnico ou administrador. Atendimento de no máximo 12 h; dois atendimentos do mesmo atendente não podem se sobrepor (`409`; horários colados são permitidos).
