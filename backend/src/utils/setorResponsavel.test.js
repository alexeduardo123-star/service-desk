import { describe, expect, it } from "vitest";
import { normalizar, setorResponsavel } from "./setorResponsavel.js";

describe("setorResponsavel", () => {
  it("problemas de computador, rede e acesso vão para a TI pela categoria", () => {
    expect(setorResponsavel({ categoria: "Hardware", titulo: "Monitor piscando" })).toBe("TI");
    expect(setorResponsavel({ categoria: "Rede", titulo: "Ponto de rede sem sinal" })).toBe("TI");
    expect(setorResponsavel({ categoria: { nome: "Acessos" }, titulo: "Senha bloqueada" })).toBe("TI");
    // Sistema de ponto fora do ar é técnico, mesmo falando de "ponto".
    expect(setorResponsavel({ categoria: "Software", titulo: "Sistema de ponto fora do ar" })).toBe("TI");
  });

  it("categorias dos outros setores", () => {
    expect(setorResponsavel({ categoria: "Financeiro e pagamentos", titulo: "x" })).toBe("Financeiro");
    expect(setorResponsavel({ categoria: "Departamento Pessoal", titulo: "x" })).toBe("RH");
    expect(setorResponsavel({ categoria: "Vendas e clientes", titulo: "x" })).toBe("Comercial");
    expect(setorResponsavel({ categoria: "Entregas e estoque", titulo: "x" })).toBe("Logística");
    expect(setorResponsavel({ categoria: "Administrativo", titulo: "x" })).toBe("Diretoria");
  });

  it("sem categoria conhecida, decide pelo texto", () => {
    expect(setorResponsavel({ categoria: "Outros", titulo: "Reembolso de despesa de viagem" })).toBe("Financeiro");
    expect(setorResponsavel({ titulo: "Nota fiscal com valor errado" })).toBe("Financeiro");
    expect(setorResponsavel({ titulo: "Solicitação de férias" })).toBe("RH");
    expect(setorResponsavel({ titulo: "Holerite com desconto indevido" })).toBe("RH");
    expect(setorResponsavel({ titulo: "Ajuste de ponto" })).toBe("RH");
    expect(setorResponsavel({ titulo: "Notebook não liga" })).toBe("TI");
    expect(setorResponsavel({ titulo: "Frete da entrega para a filial" })).toBe("Logística");
  });

  it("folha de pagamento é do RH, não do Financeiro", () => {
    expect(setorResponsavel({ titulo: "Erro na folha de pagamento" })).toBe("RH");
  });

  it("casa só palavra inteira", () => {
    // "redefinição" não é "rede".
    expect(setorResponsavel({ titulo: "Redefinição de meta" })).toBeNull();
  });

  it("sem pista nenhuma devolve null", () => {
    expect(setorResponsavel({ titulo: "Dúvida geral" })).toBeNull();
    expect(setorResponsavel()).toBeNull();
  });
});

describe("normalizar", () => {
  it("tira acento e maiúscula", () => {
    expect(normalizar("  Logística ")).toBe("logistica");
    expect(normalizar(null)).toBe("");
  });
});
