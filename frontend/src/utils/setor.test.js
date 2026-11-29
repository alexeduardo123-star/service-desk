import { describe, expect, it } from "vitest";
import * as setor from "./setor";

const { ROTULO_SETOR_RESPONSAVEL, TODOS_OS_SETORES, opcoesSetor } = setor;

describe("rótulos do setor responsável", () => {
  it("o campo e os filtros falam de setor responsável", () => {
    expect(ROTULO_SETOR_RESPONSAVEL).toBe("Setor responsável");
    expect(TODOS_OS_SETORES).toBe("Todos os setores");
  });

  it("não existe mais setor inicial vindo do usuário logado", () => {
    expect(setor).not.toHaveProperty("setorInicial");
  });
});

describe("opcoesSetor", () => {
  it("monta as opções do select a partir dos departamentos", () => {
    expect(opcoesSetor([{ id: 1, nome: "TI" }, { id: 2, nome: "Financeiro" }])).toEqual([
      { value: 1, label: "TI" },
      { value: 2, label: "Financeiro" },
    ]);
    expect(opcoesSetor()).toEqual([]);
  });
});
