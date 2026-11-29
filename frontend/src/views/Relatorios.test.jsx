import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

// Estável como o hook de verdade (senão os efeitos que dependem dele rodam em loop).
const notificar = vi.fn();
vi.mock("../store/useNotification", () => ({ useNotification: () => ({ notificar }) }));
vi.mock("../auth/useAuth", () => ({ useAuth: () => ({ usuario: { id: 20, nome: "Téc", papel: "TECNICO" } }) }));
vi.mock("../services/relatorioService", () => ({ default: { gerarChamados: vi.fn(), listarSalvos: vi.fn() } }));
vi.mock("../services/categoriaService", () => ({ default: { listar: vi.fn().mockResolvedValue([]) } }));
vi.mock("../services/prioridadeService", () => ({ default: { listar: vi.fn().mockResolvedValue([]) } }));
vi.mock("../services/departamentoService", () => ({ default: { listar: vi.fn() } }));
vi.mock("../services/usuarioService", () => ({ default: { listar: vi.fn().mockResolvedValue([]) } }));

const relatorioService = (await import("../services/relatorioService")).default;
const departamentoService = (await import("../services/departamentoService")).default;
const { default: Relatorios } = await import("./Relatorios");

// 12 linhas da TI (3 abertas) e 13 do Financeiro; a tabela mostra 10 por página.
const LINHAS = [
  ...Array.from({ length: 12 }, (_, i) => ({ id: 100 + i, titulo: `TI ${i}`, status: i < 3 ? "ABERTO" : "FECHADO", setor: "TI", setorId: 1 })),
  ...Array.from({ length: 13 }, (_, i) => ({ id: 200 + i, titulo: `Fin ${i}`, status: "FECHADO", setor: "Financeiro", setorId: 2 })),
];

// Faz o papel da API: aplica status e departamentoId.
function gerarComoApi(filtros = {}) {
  const linhas = LINHAS.filter(
    (l) => (!filtros.status || l.status === filtros.status) && (!filtros.departamentoId || l.setorId === Number(filtros.departamentoId))
  );
  return Promise.resolve({
    geradoEm: "2026-11-29T12:00:00Z",
    geradoPor: "Téc",
    total: linhas.length,
    truncado: false,
    linhas,
    resumo: { tempoMedioResolucaoHoras: null, slaCumpridoPercentual: null, totais: { slaVencidos: 0 }, porStatus: [], porCategoria: [], topTecnicos: [] },
  });
}

const filtroSetor = () => screen.getByRole("combobox", { name: "Setor responsável" });
const ultimosFiltros = () => relatorioService.gerarChamados.mock.calls.at(-1)[0];

beforeEach(() => {
  vi.clearAllMocks();
  relatorioService.gerarChamados.mockImplementation(gerarComoApi);
  relatorioService.listarSalvos.mockResolvedValue([]);
  departamentoService.listar.mockResolvedValue([
    { id: 1, nome: "TI" },
    { id: 2, nome: "Financeiro" },
  ]);
});

describe("Relatórios: filtro de setor responsável", () => {
  it("chama 'Setor responsável', tem 'Todos os setores' e a coluna também é setor responsável", async () => {
    render(<Relatorios />);
    await screen.findByRole("option", { name: "TI" });

    expect(filtroSetor()).toHaveValue("");
    expect(screen.getByRole("option", { name: "Todos os setores" })).toBeInTheDocument();
    expect(await screen.findByRole("columnheader", { name: "Setor responsável" })).toBeInTheDocument();
  });

  it("setor + status vão juntos para a API e a tabela volta para a página 1", async () => {
    render(<Relatorios />);
    await screen.findByText("Página 1 de 3 — 25 registros");
    await screen.findByRole("option", { name: "TI" });
    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(screen.getByText("Página 2 de 3 — 25 registros")).toBeInTheDocument();

    fireEvent.change(filtroSetor(), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Gerar relatório" }));

    expect(await screen.findByText("Página 1 de 2 — 12 registros")).toBeInTheDocument();
    expect(ultimosFiltros()).toMatchObject({ departamentoId: "1", status: "" });

    fireEvent.change(screen.getByRole("combobox", { name: "Status" }), { target: { value: "ABERTO" } });
    fireEvent.click(screen.getByRole("button", { name: "Gerar relatório" }));

    await waitFor(() => expect(ultimosFiltros()).toMatchObject({ departamentoId: "1", status: "ABERTO" }));
    expect(await screen.findByText("Chamados (3)")).toBeInTheDocument();
  });
});
