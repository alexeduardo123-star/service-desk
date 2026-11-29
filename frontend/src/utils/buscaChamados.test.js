import { describe, it, expect } from "vitest";
import { comParametros, textoVazioDaBusca } from "./buscaChamados";

describe("textoVazioDaBusca", () => {
  it("cita o termo buscado", () => {
    expect(textoVazioDaBusca("  vpn ")).toBe('Nenhum chamado encontrado para "vpn".');
  });

  it("sem busca usa o texto padrão", () => {
    expect(textoVazioDaBusca("")).toBe("Nenhum chamado encontrado.");
    expect(textoVazioDaBusca(undefined)).toBe("Nenhum chamado encontrado.");
  });
});

describe("comParametros", () => {
  it("coloca e tira parâmetros da URL", () => {
    const params = comParametros("q=velho&status=ABERTO", { q: "vpn", status: "", departamentoId: 2 });
    expect(params.toString()).toBe("q=vpn&departamentoId=2");
  });

  it("valor só com espaços é tratado como vazio", () => {
    expect(comParametros("q=x", { q: "   " }).toString()).toBe("");
  });
});
