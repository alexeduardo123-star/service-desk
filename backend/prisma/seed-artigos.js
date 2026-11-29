// Alimenta a base de conhecimento de um banco que já existe, sem recriar nada:
//
//   npm run seed:artigos
//
// Cria as categorias de cada setor que faltarem e os artigos de
// prisma/dados/artigosBase.js que ainda não existem (procura pelo título).
// Pode rodar quantas vezes quiser.
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { ARTIGOS_BASE, alimentarBaseConhecimento } from "./dados/artigosBase.js";

const prisma = new PrismaClient();

alimentarBaseConhecimento(prisma)
  .then((criados) => {
    const existentes = ARTIGOS_BASE.length - criados;
    console.log(`Base de conhecimento: ${criados} artigo(s) criado(s), ${existentes} já existia(m).`);
  })
  .catch((e) => {
    console.error(e.message ?? e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
