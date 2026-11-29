import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { chamadoAntigo } from "../components/cardsChamado.fixtures";

// Estável como o hook de verdade (senão os efeitos que dependem dele rodam em loop).
const notificar = vi.fn();
vi.mock("../store/useNotification", () => ({ useNotification: () => ({ notificar }) }));
vi.mock("../auth/useAuth", () => ({ useAuth: () => ({ usuario: { id: 20, nome: "Téc", papel: "TECNICO" } }) }));
vi.mock("../services/ticketService", () => ({ default: { listar: vi.fn() } }));
vi.mock("../services/prioridadeService", () => ({ default: { listar: vi.fn().mockResolvedValue([]) } }));
vi.mock("../services/categoriaService", () => ({ default: { listar: vi.fn().mockResolvedValue([]) } }));
vi.mock("../services/departamentoService", () => ({ default: { listar: vi.fn() } }));

const ticketService = (await import("../services/ticketService")).default;
const departamentoService = (await import("../services/departamentoService")).default;
const { default: Kanban } = await import("./Kanban");

const TI = { id: 1, nome: "TI" };
const RH = { id: 3, nome: "RH" };

const CHAMADOS = [
  chamadoAntigo({ id: 1, titulo: "Notebook não liga", status: "ABERTO", departamento: TI }),
  chamadoAntigo({ id: 2, titulo: "VPN não conecta", status: "EM_ANDAMENTO", departamento: TI }),
  chamadoAntigo({ id: 3, titulo: "Solicitação de férias", status: "ABERTO", departamento: RH }),
  chamadoAntigo({ id: 4, titulo: "Chamado antigo sem setor", status: "ABERTO", departamento: null }),
];

const coluna = (nome) => screen.getByRole("region", { name: `Coluna ${nome}` });
const filtroSetor = () => screen.getByRole("combobox", { name: "Setor responsável" });

beforeEach(() => {
  vi.clearAllMocks();
  ticketService.listar.mockResolvedValue(CHAMADOS);
  departamentoService.listar.mockResolvedValue([TI, RH]);
});

function renderizar() {
  return render(
    <MemoryRouter>
      <Kanban />
    </MemoryRouter>
  );
}

describe("Kanban: filtro de setor responsável", () => {
  it("chama 'Setor responsável' e começa em 'Todos os setores'", async () => {
    renderizar();
    await screen.findByRole("option", { name: "TI" });

    expect(filtroSetor()).toHaveValue("");
    expect(screen.getByRole("option", { name: "Todos os setores" }).selected).toBe(true);
    expect(within(coluna("Aberto")).getAllByRole("link")).toHaveLength(3);
  });

  it("filtra as colunas pelo setor que atende", async () => {
    renderizar();
    await screen.findByText("Notebook não liga");
    await screen.findByRole("option", { name: "TI" });

    fireEvent.change(filtroSetor(), { target: { value: "1" } });

    expect(within(coluna("Aberto")).getByText("Notebook não liga")).toBeInTheDocument();
    expect(within(coluna("Aberto")).queryByText("Solicitação de férias")).not.toBeInTheDocument();
    expect(within(coluna("Em andamento")).getByText("VPN não conecta")).toBeInTheDocument();

    fireEvent.change(filtroSetor(), { target: { value: "3" } });

    expect(within(coluna("Aberto")).getByText("Solicitação de férias")).toBeInTheDocument();
    expect(within(coluna("Em andamento")).getByText("Nenhum chamado")).toBeInTheDocument();
  });
});
