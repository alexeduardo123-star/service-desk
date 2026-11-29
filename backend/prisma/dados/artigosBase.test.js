import { describe, it, expect, vi } from "vitest";
import { ARTIGOS_BASE, alimentarBaseConhecimento, garantirArtigos } from "./artigosBase.js";
import { CATEGORIAS_POR_SETOR, setorDaCategoria } from "./categorias.js";

function prismaFalso() {
  const banco = [];
  return {
    banco,
    baseConhecimento: {
      findFirst: vi.fn(async ({ where }) => banco.find((a) => a.titulo === where.titulo) ?? null),
      create: vi.fn(async ({ data }) => {
        const artigo = { id: banco.length + 1, ...data };
        banco.push(artigo);
        return artigo;
      }),
    },
  };
}

describe("ARTIGOS_BASE", () => {
  it("tem pelo menos 30 artigos, sem título repetido", () => {
    expect(ARTIGOS_BASE.length).toBeGreaterThanOrEqual(30);
    expect(new Set(ARTIGOS_BASE.map((a) => a.titulo)).size).toBe(ARTIGOS_BASE.length);
  });

  it("toda categoria usada existe em CATEGORIAS_POR_SETOR", () => {
    const desconhecidas = ARTIGOS_BASE.filter((a) => !setorDaCategoria(a.categoria)).map((a) => a.categoria);
    expect(desconhecidas).toEqual([]);
  });

  it("cobre todos os setores", () => {
    const setores = new Set(ARTIGOS_BASE.map((a) => setorDaCategoria(a.categoria)));
    expect([...setores].sort()).toEqual(Object.keys(CATEGORIAS_POR_SETOR).sort());
  });

  it("cada artigo tem passo a passo (entre 5 e 15 linhas)", () => {
    for (const { titulo, conteudo } of ARTIGOS_BASE) {
      const linhas = conteudo.split("\n").length;
      expect(linhas, titulo).toBeGreaterThanOrEqual(5);
      expect(linhas, titulo).toBeLessThanOrEqual(15);
    }
  });
});

describe("garantirArtigos", () => {
  const categoriaPorNome = { Hardware: { id: 1 }, Reembolso: { id: 7 } };

  it("cria os artigos ligados à categoria e ao autor", async () => {
    const prisma = prismaFalso();
    const criados = await garantirArtigos(prisma, { categoriaPorNome, autorId: 3 });

    expect(criados).toBe(ARTIGOS_BASE.length);
    const reembolso = prisma.banco.find((a) => a.titulo === "Como solicitar reembolso de despesas");
    expect(reembolso).toMatchObject({ categoriaId: 7, autorId: 3 });
    // Categoria que não está no banco: artigo sem categoria.
    expect(prisma.banco.find((a) => a.titulo === "Como solicitar férias").categoriaId).toBeNull();
  });

  it("rodar duas vezes não duplica", async () => {
    const prisma = prismaFalso();
    await garantirArtigos(prisma, { categoriaPorNome, autorId: 3 });
    const segunda = await garantirArtigos(prisma, { categoriaPorNome, autorId: 3 });

    expect(segunda).toBe(0);
    expect(prisma.banco).toHaveLength(ARTIGOS_BASE.length);
  });
});

describe("alimentarBaseConhecimento", () => {
  function prismaCompleto({ admin = { id: 1, papel: "ADMIN" } } = {}) {
    const base = prismaFalso();
    const categorias = [];
    return {
      ...base,
      departamento: { findMany: vi.fn(async () => [{ id: 1, nome: "TI" }, { id: 2, nome: "Financeiro" }]) },
      usuario: { findFirst: vi.fn(async () => admin) },
      categoria: {
        findFirst: vi.fn(async ({ where }) => categorias.find((c) => c.nome === where.nome && c.departamentoId === where.departamentoId) ?? null),
        create: vi.fn(async ({ data }) => {
          const nova = { id: categorias.length + 1, ...data };
          categorias.push(nova);
          return nova;
        }),
      },
    };
  }

  it("cria as categorias dos setores e os artigos, com o admin como autor", async () => {
    const prisma = prismaCompleto();
    const criados = await alimentarBaseConhecimento(prisma);

    expect(criados).toBe(ARTIGOS_BASE.length);
    const vpn = prisma.banco.find((a) => a.titulo === "Como conectar na VPN");
    expect(vpn.autorId).toBe(1);
    expect(vpn.categoriaId).not.toBeNull();
  });

  it("sem administrador avisa o que fazer", async () => {
    await expect(alimentarBaseConhecimento(prismaCompleto({ admin: null }))).rejects.toThrow("Rode o seed principal antes");
  });
});
