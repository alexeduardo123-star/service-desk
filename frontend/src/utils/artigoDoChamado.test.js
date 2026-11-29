import { describe, it, expect } from "vitest";
import { artigoDoChamado, podeCriarArtigo, solucaoDoChamado } from "./artigoDoChamado";

const SOLICITANTE = { id: 10, nome: "Ana" };
const ATENDENTE = { id: 20, nome: "Rafael" };
const OUTRO = { id: 30, nome: "Juliana" };

const CHAMADO = {
  id: 42,
  titulo: "VPN não conecta",
  descricao: "  Em casa a VPN dá erro de autenticação. ",
  status: "FECHADO",
  categoria: { id: 3, nome: "Rede" },
  solicitante: SOLICITANTE,
  tecnico: ATENDENTE,
  comentarios: [
    { usuario: ATENDENTE, mensagem: "Pode testar de novo?" },
    { usuario: OUTRO, mensagem: "Verifiquei o servidor." },
    { usuario: ATENDENTE, mensagem: " Senha expirada. Redefinida e VPN conectando. " },
    { usuario: SOLICITANTE, mensagem: "Funcionou, obrigado!" },
  ],
};

describe("podeCriarArtigo", () => {
  it("só para chamado fechado e quem gerencia a base", () => {
    expect(podeCriarArtigo({ papel: "TECNICO" }, CHAMADO)).toBe(true);
    expect(podeCriarArtigo({ papel: "TECNICO" }, { ...CHAMADO, status: "EM_ANDAMENTO" })).toBe(false);
    expect(podeCriarArtigo({ papel: "SOLICITANTE" }, CHAMADO)).toBe(false);
    expect(podeCriarArtigo({ papel: "TECNICO" }, null)).toBe(false);
  });
});

describe("solucaoDoChamado", () => {
  it("usa o último comentário do atendente responsável", () => {
    expect(solucaoDoChamado(CHAMADO)).toBe("Senha expirada. Redefinida e VPN conectando.");
  });

  it("sem atendente, usa o último comentário da equipe (não do solicitante)", () => {
    expect(solucaoDoChamado({ ...CHAMADO, tecnico: null })).toBe("Senha expirada. Redefinida e VPN conectando.");
    const soOutro = { ...CHAMADO, tecnico: null, comentarios: [CHAMADO.comentarios[1], CHAMADO.comentarios[3]] };
    expect(solucaoDoChamado(soOutro)).toBe("Verifiquei o servidor.");
  });

  it("sem comentários da equipe devolve vazio", () => {
    expect(solucaoDoChamado({ ...CHAMADO, comentarios: [CHAMADO.comentarios[3]] })).toBe("");
    expect(solucaoDoChamado({ ...CHAMADO, comentarios: undefined })).toBe("");
  });
});

describe("artigoDoChamado", () => {
  it("monta título, categoria e conteúdo (problema + solução)", () => {
    expect(artigoDoChamado(CHAMADO)).toEqual({
      titulo: "VPN não conecta",
      categoriaId: "3",
      conteudo: [
        "Problema: Em casa a VPN dá erro de autenticação.",
        "",
        "Solução: Senha expirada. Redefinida e VPN conectando.",
        "",
        "(Artigo criado a partir do chamado #42.)",
      ].join("\n"),
    });
  });

  it("sem solução registrada deixa um lembrete para preencher", () => {
    const artigo = artigoDoChamado({ ...CHAMADO, categoria: null, comentarios: [] });
    expect(artigo.categoriaId).toBe("");
    expect(artigo.conteudo).toContain("Solução: (Descreva aqui como o problema foi resolvido.)");
  });
});
