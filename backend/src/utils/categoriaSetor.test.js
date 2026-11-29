import { describe, it, expect } from "vitest";
import { erroCategoriaDoSetor, filtroCategorias } from "./categoriaSetor.js";

describe("filtroCategorias", () => {
  it("sem setor lista todas", () => {
    expect(filtroCategorias({})).toEqual({});
    expect(filtroCategorias({ departamentoId: "" })).toEqual({});
    expect(filtroCategorias({ departamentoId: "abc" })).toEqual({});
  });

  it("com setor traz as do setor e as que valem para todos", () => {
    expect(filtroCategorias({ departamentoId: "2" })).toEqual({ OR: [{ departamentoId: 2 }, { departamentoId: null }] });
  });
});

describe("erroCategoriaDoSetor", () => {
  it("aceita categoria do mesmo setor", () => {
    expect(erroCategoriaDoSetor({ id: 1, departamentoId: 2 }, 2)).toBeNull();
    expect(erroCategoriaDoSetor({ id: 1, departamentoId: 2 }, "2")).toBeNull();
  });

  it("recusa categoria de outro setor", () => {
    expect(erroCategoriaDoSetor({ id: 1, departamentoId: 1 }, 2)).toBe("A categoria escolhida não pertence ao setor responsável");
  });

  it("categoria sem setor vale para todos", () => {
    expect(erroCategoriaDoSetor({ id: 1, departamentoId: null }, 2)).toBeNull();
  });

  it("chamado sem setor não é barrado (chamados antigos)", () => {
    expect(erroCategoriaDoSetor({ id: 1, departamentoId: 1 }, null)).toBeNull();
  });

  it("categoria inexistente", () => {
    expect(erroCategoriaDoSetor(null, 2)).toBe("Categoria inválida");
  });
});
