import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const notificar = vi.fn();

vi.mock("../store/useNotification", () => ({ useNotification: () => ({ notificar }) }));
vi.mock("../auth/useAuth", () => ({ useAuth: () => ({ usuario: { id: 1, nome: "Ana", papel: "SOLICITANTE" } }) }));
vi.mock("../services/baseConhecimentoService", () => ({ default: { listar: vi.fn(), criar: vi.fn(), excluir: vi.fn() } }));
vi.mock("../services/categoriaService", () => ({ default: { listar: vi.fn() } }));
vi.mock("../services/departamentoService", () => ({ default: { listar: vi.fn() } }));

const baseConhecimentoService = (await import("../services/baseConhecimentoService")).default;
const categoriaService = (await import("../services/categoriaService")).default;
const departamentoService = (await import("../services/departamentoService")).default;
const { default: BaseConhecimento } = await import("./BaseConhecimento");

function renderizar(state) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: "/kb", state }]}>
      <BaseConhecimento />
    </MemoryRouter>
  );
}

const VPN = {
  id: 1,
  titulo: "Configurar a VPN",
  conteudo: "Abra o cliente.",
  categoria: { id: 3, nome: "Rede" },
  autor: { nome: "Téc" },
  createdAt: "2026-11-20T10:00:00Z",
};

beforeEach(() => {
  vi.clearAllMocks();
  categoriaService.listar.mockResolvedValue([
    { id: 3, nome: "Rede", departamentoId: 1, departamento: { id: 1, nome: "TI" } },
    { id: 5, nome: "Hardware", departamentoId: 1, departamento: { id: 1, nome: "TI" } },
    { id: 8, nome: "Reembolso", departamentoId: 2, departamento: { id: 2, nome: "Financeiro" } },
  ]);
  departamentoService.listar.mockResolvedValue([
    { id: 1, nome: "TI" },
    { id: 2, nome: "Financeiro" },
  ]);
  baseConhecimentoService.listar.mockResolvedValue([VPN]);
});

describe("BaseConhecimento: busca", () => {
  it("abre listando tudo, sem filtros", async () => {
    renderizar();

    expect(await screen.findByText("Configurar a VPN")).toBeInTheDocument();
    expect(baseConhecimentoService.listar).toHaveBeenCalledWith({ q: "", categoriaId: "", departamentoId: "" });
  });

  it("busca o texto digitado só depois de uma pausa, sem uma chamada por tecla", async () => {
    renderizar();
    await screen.findByText("Configurar a VPN");
    const campo = screen.getByRole("searchbox", { name: "Buscar" });

    fireEvent.change(campo, { target: { value: "v" } });
    fireEvent.change(campo, { target: { value: "vp" } });
    fireEvent.change(campo, { target: { value: " vpn " } });
    expect(baseConhecimentoService.listar).toHaveBeenCalledTimes(1);

    await waitFor(() => expect(baseConhecimentoService.listar).toHaveBeenCalledTimes(2));
    expect(baseConhecimentoService.listar).toHaveBeenLastCalledWith({ q: "vpn", categoriaId: "", departamentoId: "" });
  });

  it("filtra pela categoria escolhida", async () => {
    renderizar();
    await screen.findByRole("option", { name: "Hardware (TI)" });

    fireEvent.change(screen.getByRole("combobox", { name: "Filtrar por categoria" }), { target: { value: "5" } });

    await waitFor(() => expect(baseConhecimentoService.listar).toHaveBeenLastCalledWith({ q: "", categoriaId: "5", departamentoId: "" }));
  });

  it("mostra 'Nenhum artigo encontrado' quando a busca volta vazia", async () => {
    renderizar();
    await screen.findByText("Configurar a VPN");
    baseConhecimentoService.listar.mockResolvedValue([]);

    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar" }), { target: { value: "inexistente" } });

    expect(await screen.findByText("Nenhum artigo encontrado.")).toBeInTheDocument();
    expect(screen.queryByText("Configurar a VPN")).not.toBeInTheDocument();
  });

  it("sem filtros e sem artigos mantém a mensagem de base vazia", async () => {
    baseConhecimentoService.listar.mockResolvedValue([]);
    renderizar();

    expect(await screen.findByText("Nenhum artigo publicado ainda.")).toBeInTheDocument();
  });

  it("resposta atrasada de uma busca antiga não sobrescreve a mais nova", async () => {
    let responderAntiga;
    baseConhecimentoService.listar
      .mockResolvedValueOnce([VPN]) // carga inicial
      .mockReturnValueOnce(new Promise((r) => (responderAntiga = r))) // "imp" (fica pendurada)
      .mockResolvedValueOnce([]); // "impressora"
    renderizar();
    await screen.findByText("Configurar a VPN");
    const campo = screen.getByRole("searchbox", { name: "Buscar" });

    fireEvent.change(campo, { target: { value: "imp" } });
    await waitFor(() => expect(baseConhecimentoService.listar).toHaveBeenCalledTimes(2));
    fireEvent.change(campo, { target: { value: "impressora" } });
    expect(await screen.findByText("Nenhum artigo encontrado.")).toBeInTheDocument();

    responderAntiga([VPN]);
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByText("Configurar a VPN")).not.toBeInTheDocument();
  });

  it("erro ao carregar avisa a pessoa", async () => {
    baseConhecimentoService.listar.mockRejectedValue(new Error("falhou"));
    renderizar();

    await waitFor(() => expect(notificar).toHaveBeenCalledWith("Erro ao carregar os artigos", "erro"));
  });
});

describe("BaseConhecimento: setores", () => {
  it("filtra pelo setor e mostra só as categorias dele", async () => {
    renderizar();
    await screen.findByRole("option", { name: "Financeiro" });

    fireEvent.change(screen.getByRole("combobox", { name: "Filtrar por setor" }), { target: { value: "2" } });

    await waitFor(() =>
      expect(baseConhecimentoService.listar).toHaveBeenLastCalledWith({ q: "", categoriaId: "", departamentoId: "2" })
    );
    const categorias = screen.getByRole("combobox", { name: "Filtrar por categoria" });
    const opcoes = [...categorias.querySelectorAll("option")].map((o) => o.textContent);
    expect(opcoes).toEqual(["Todas", "Reembolso"]);
  });

  it("trocar o setor limpa a categoria de outro setor", async () => {
    renderizar();
    await screen.findByRole("option", { name: "Hardware (TI)" });
    fireEvent.change(screen.getByRole("combobox", { name: "Filtrar por categoria" }), { target: { value: "5" } });
    await waitFor(() => expect(baseConhecimentoService.listar).toHaveBeenLastCalledWith({ q: "", categoriaId: "5", departamentoId: "" }));

    fireEvent.change(screen.getByRole("combobox", { name: "Filtrar por setor" }), { target: { value: "2" } });

    await waitFor(() => expect(baseConhecimentoService.listar).toHaveBeenLastCalledWith({ q: "", categoriaId: "", departamentoId: "2" }));
  });

  it("mostra o setor e a categoria de cada artigo", async () => {
    baseConhecimentoService.listar.mockResolvedValue([
      { ...VPN, categoria: { id: 3, nome: "Rede", departamento: { id: 1, nome: "TI" } } },
    ]);
    renderizar();

    expect(await screen.findByText(/TI · Rede ·/)).toBeInTheDocument();
  });
});

describe("BaseConhecimento: artigo a partir de um chamado", () => {
  it("abre o cadastro já preenchido com o rascunho vindo do chamado", async () => {
    renderizar({ artigoInicial: { titulo: "VPN não conecta", categoriaId: "3", conteudo: "Problema: x\n\nSolução: y" } });

    expect(await screen.findByText(/Rascunho criado a partir do chamado/)).toBeInTheDocument();
    expect(screen.getByLabelText("Título")).toHaveValue("VPN não conecta");
    expect(screen.getByLabelText("Conteúdo")).toHaveValue("Problema: x\n\nSolução: y");
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Categoria (opcional)" })).toHaveValue("3"));
  });
});

