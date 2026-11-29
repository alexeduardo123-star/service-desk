import { describe, it, expect, vi } from "vitest";
import { CATEGORIAS_POR_SETOR, garantirCategorias, setorDaCategoria } from "./categorias.js";

function prismaFalso(existentes = []) {
  const banco = [...existentes];
  return {
    banco,
    categoria: {
      findFirst: vi.fn(async ({ where }) => banco.find((c) => c.nome === where.nome && c.departamentoId === where.departamentoId) ?? null),
      create: vi.fn(async ({ data }) => {
        const nova = { id: banco.length + 1, ...data };
        banco.push(nova);
        return nova;
      }),
    },
  };
}

describe("CATEGORIAS_POR_SETOR", () => {
  it("não repete nome de categoria entre setores", () => {
    const nomes = Object.values(CATEGORIAS_POR_SETOR).flat().map(([nome]) => nome);
    expect(new Set(nomes).size).toBe(nomes.length);
  });

  it("TI não tem categorias do Financeiro e vice-versa", () => {
    const ti = CATEGORIAS_POR_SETOR.TI.map(([n]) => n);
    const financeiro = CATEGORIAS_POR_SETOR.Financeiro.map(([n]) => n);
    expect(ti).toContain("Software");
    expect(financeiro).not.toContain("Software");
  });
});

describe("setorDaCategoria", () => {
  it("encontra o setor pelo nome da categoria", () => {
    expect(setorDaCategoria("Reembolso")).toBe("Financeiro");
    expect(setorDaCategoria("Férias")).toBe("RH");
    expect(setorDaCategoria("Hardware")).toBe("TI");
  });

  it("devolve null para categoria desconhecida", () => {
    expect(setorDaCategoria("Inexistente")).toBeNull();
  });
});

describe("garantirCategorias", () => {
  it("cria as categorias de cada setor ligadas ao setor", async () => {
    const prisma = prismaFalso();
    const porNome = await garantirCategorias(prisma, { TI: 1, Financeiro: 2 });

    expect(porNome.Hardware.departamentoId).toBe(1);
    expect(porNome.Reembolso.departamentoId).toBe(2);
    expect(porNome["Compras e aquisições"].exigeAprovacao).toBe(true);
    // Setores que não existem no banco são pulados.
    expect(porNome.Férias).toBeUndefined();
  });

  it("não duplica ao rodar de novo e reaproveita as que já existem", async () => {
    const prisma = prismaFalso([{ id: 99, nome: "Hardware", departamentoId: 1 }]);
    await garantirCategorias(prisma, { TI: 1 });
    const total = prisma.banco.length;
    const segunda = await garantirCategorias(prisma, { TI: 1 });

    expect(prisma.banco.length).toBe(total);
    expect(segunda.Hardware.id).toBe(99);
  });
});
