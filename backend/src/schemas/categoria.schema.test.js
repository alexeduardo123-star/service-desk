import { describe, it, expect } from "vitest";
import { categoriaSchema } from "./categoria.schema.js";

describe("categoriaSchema", () => {
  it("aceita categoria com nome e setor", () => {
    const r = categoriaSchema.safeParse({ nome: "Reembolso", departamentoId: 2 });
    expect(r.success).toBe(true);
    expect(r.data).toEqual({ nome: "Reembolso", descricao: null, exigeAprovacao: false, departamentoId: 2 });
  });

  it("converte o setor que vem como texto do formulário", () => {
    const r = categoriaSchema.safeParse({ nome: "Rede", departamentoId: "1" });
    expect(r.data.departamentoId).toBe(1);
  });

  it.each([undefined, null, "", 0])("exige o setor (%s)", (departamentoId) => {
    const r = categoriaSchema.safeParse({ nome: "Rede", departamentoId });
    expect(r.success).toBe(false);
    expect(r.error.issues[0].message).toBe("Informe o setor da categoria");
  });

  it("exige o nome", () => {
    const r = categoriaSchema.safeParse({ nome: " ", departamentoId: 1 });
    expect(r.success).toBe(false);
    expect(r.error.issues[0].message).toBe("Informe o nome da categoria");
  });
});
