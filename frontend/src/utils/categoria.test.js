import { describe, it, expect } from "vitest";
import { alterarFiltroComSetor, categoriaAposTrocarSetor, categoriasDoSetor, opcoesCategoria } from "./categoria";

const CATEGORIAS = [
  { id: 1, nome: "Software", departamentoId: 1, departamento: { id: 1, nome: "TI" } },
  { id: 2, nome: "Reembolso", departamentoId: 2, departamento: { id: 2, nome: "Financeiro" } },
  { id: 3, nome: "Outros", departamentoId: null, departamento: null },
];

describe("categoriasDoSetor", () => {
  it("sem setor devolve todas", () => {
    expect(categoriasDoSetor(CATEGORIAS, "")).toHaveLength(3);
  });

  it("com setor devolve as do setor e as que valem para todos", () => {
    expect(categoriasDoSetor(CATEGORIAS, "2").map((c) => c.nome)).toEqual(["Reembolso", "Outros"]);
    expect(categoriasDoSetor(CATEGORIAS, 1).map((c) => c.nome)).toEqual(["Software", "Outros"]);
  });
});

describe("opcoesCategoria", () => {
  it("usa só o nome por padrão", () => {
    expect(opcoesCategoria(CATEGORIAS)[0]).toEqual({ value: 1, label: "Software" });
  });

  it("com comSetor mostra o setor no rótulo", () => {
    expect(opcoesCategoria(CATEGORIAS, { comSetor: true }).map((o) => o.label)).toEqual([
      "Software (TI)",
      "Reembolso (Financeiro)",
      "Outros",
    ]);
  });
});

describe("categoriaAposTrocarSetor", () => {
  it("mantém a categoria que é do novo setor", () => {
    expect(categoriaAposTrocarSetor("2", CATEGORIAS, "2")).toBe("2");
    expect(categoriaAposTrocarSetor("3", CATEGORIAS, "1")).toBe("3");
  });

  it("limpa a categoria de outro setor", () => {
    expect(categoriaAposTrocarSetor("1", CATEGORIAS, "2")).toBe("");
  });

  it("sem categoria escolhida continua vazio", () => {
    expect(categoriaAposTrocarSetor("", CATEGORIAS, "2")).toBe("");
  });
});

describe("alterarFiltroComSetor", () => {
  it("trocar o setor limpa a categoria de outro setor", () => {
    const filtros = { departamentoId: "1", categoriaId: "1", prioridadeId: "3" };
    expect(alterarFiltroComSetor(filtros, "departamentoId", "2", CATEGORIAS)).toEqual({
      departamentoId: "2",
      categoriaId: "",
      prioridadeId: "3",
    });
  });

  it("outros campos não mexem na categoria", () => {
    const filtros = { departamentoId: "1", categoriaId: "1" };
    expect(alterarFiltroComSetor(filtros, "prioridadeId", "2", CATEGORIAS)).toEqual({ ...filtros, prioridadeId: "2" });
  });
});
