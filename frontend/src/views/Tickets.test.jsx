import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { chamadoAntigo } from "../components/cardsChamado.fixtures";

vi.mock("../services/ticketService", () => ({ default: { listar: vi.fn() } }));
vi.mock("../services/departamentoService", () => ({ default: { listar: vi.fn() } }));

const ticketService = (await import("../services/ticketService")).default;
const departamentoService = (await import("../services/departamentoService")).default;
const { default: Tickets } = await import("./Tickets");

const TI = { id: 1, nome: "TI" };
const FINANCEIRO = { id: 2, nome: "Financeiro" };

// 12 chamados da TI (os 4 primeiros abertos) e 13 do Financeiro: com 10 por
// página, "Todos" tem 3 páginas e a TI, 2.
const CHAMADOS = [
  ...Array.from({ length: 12 }, (_, i) =>
    chamadoAntigo({ id: 100 + i, titulo: `TI ${i}`, status: i < 4 ? "ABERTO" : "EM_ANDAMENTO", departamento: TI })
  ),
  ...Array.from({ length: 13 }, (_, i) =>
    chamadoAntigo({ id: 200 + i, titulo: `Fin ${i}`, status: i < 2 ? "ABERTO" : "FECHADO", departamento: FINANCEIRO })
  ),
];

// Faz o papel da API: aplica status e departamentoId como o montarFiltroTickets.
function listarComoApi({ status, departamentoId } = {}) {
  return Promise.resolve(
    CHAMADOS.filter((t) => (!status || t.status === status) && (!departamentoId || t.departamento.id === Number(departamentoId)))
  );
}

const filtroSetor = () => screen.getByRole("combobox", { name: "Setor responsável" });
const ultimaBusca = () => ticketService.listar.mock.calls.at(-1)[0];

function renderizar(url = "/tickets") {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Tickets />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  ticketService.listar.mockImplementation(listarComoApi);
  departamentoService.listar.mockResolvedValue([TI, FINANCEIRO]);
});

describe("Tickets: filtro de setor responsável", () => {
  it("chama 'Setor responsável' e começa em 'Todos os setores'", async () => {
    renderizar();

    await screen.findByRole("option", { name: "TI" });
    expect(filtroSetor()).toHaveValue("");
    expect(screen.getByRole("option", { name: "Todos os setores" }).selected).toBe(true);
  });

  it("manda o departamentoId para a API e mostra só o setor escolhido", async () => {
    renderizar();
    await screen.findByText("Página 1 de 3 — 25 registros");

    fireEvent.change(filtroSetor(), { target: { value: "1" } });

    expect(await screen.findByText("Página 1 de 2 — 12 registros")).toBeInTheDocument();
    expect(ultimaBusca()).toEqual({ ordem: "antigos", departamentoId: "1" });
    expect(screen.getByText("TI 0")).toBeInTheDocument();
    expect(screen.queryByText("Fin 0")).not.toBeInTheDocument();
  });

  it("trocar o setor volta para a página 1", async () => {
    renderizar();
    await screen.findByText("Página 1 de 3 — 25 registros");
    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(screen.getByText("Página 3 de 3 — 25 registros")).toBeInTheDocument();

    fireEvent.change(filtroSetor(), { target: { value: "2" } });

    expect(await screen.findByText("Página 1 de 2 — 13 registros")).toBeInTheDocument();
  });

  it("combina com o filtro de status: Aberto + TI, depois Todos + TI", async () => {
    renderizar();
    await screen.findByRole("option", { name: "TI" });

    fireEvent.change(filtroSetor(), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Aberto" }));

    await waitFor(() => expect(ultimaBusca()).toEqual({ ordem: "antigos", status: "ABERTO", departamentoId: "1" }));
    await waitFor(() => expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(4));
    expect(filtroSetor()).toHaveValue("1");

    fireEvent.click(screen.getByRole("button", { name: "Todos" }));

    await waitFor(() => expect(ultimaBusca()).toEqual({ ordem: "antigos", departamentoId: "1" }));
    expect(await screen.findByText("Página 1 de 2 — 12 registros")).toBeInTheDocument();
  });

  it("voltar para 'Todos os setores' tira o departamentoId da busca", async () => {
    renderizar();
    await screen.findByRole("option", { name: "TI" });
    fireEvent.change(filtroSetor(), { target: { value: "1" } });
    await screen.findByText("Página 1 de 2 — 12 registros");

    fireEvent.change(filtroSetor(), { target: { value: "" } });

    expect(await screen.findByText("Página 1 de 3 — 25 registros")).toBeInTheDocument();
    expect(ultimaBusca()).toEqual({ ordem: "antigos" });
  });

  it("resposta atrasada de uma busca antiga não sobrescreve a do filtro atual", async () => {
    let responderPrimeira;
    ticketService.listar.mockImplementationOnce(() => new Promise((r) => (responderPrimeira = r)));
    renderizar();
    await screen.findByRole("option", { name: "TI" });

    fireEvent.change(filtroSetor(), { target: { value: "1" } });
    await screen.findByText("Página 1 de 2 — 12 registros");

    // A busca inicial (todos os setores) só chega agora.
    responderPrimeira(CHAMADOS);
    await new Promise((r) => setTimeout(r, 0));

    expect(screen.getByText("Página 1 de 2 — 12 registros")).toBeInTheDocument();
    expect(screen.queryByText("Fin 0")).not.toBeInTheDocument();
  });
});

describe("Tickets: busca", () => {
  const campoBusca = () => screen.getByRole("searchbox", { name: "Buscar chamados" });

  it("depois de uma pausa na digitação, manda ?q= para a API", async () => {
    renderizar();
    await screen.findByText("Página 1 de 3 — 25 registros");

    fireEvent.change(campoBusca(), { target: { value: "#105" } });
    // Ainda dentro do debounce: a busca não foi enviada.
    expect(ultimaBusca().q).toBeUndefined();

    await waitFor(() => expect(ultimaBusca()).toEqual({ ordem: "antigos", q: "#105" }));
  });

  it("busca que já vem na URL preenche o campo e vai para a API", async () => {
    renderizar("/tickets?q=vpn&status=ABERTO");

    await waitFor(() => expect(ultimaBusca()).toEqual({ ordem: "antigos", status: "ABERTO", q: "vpn" }));
    expect(campoBusca()).toHaveValue("vpn");
    expect(screen.getByRole("button", { name: "Aberto" })).toHaveAttribute("aria-pressed", "true");
  });

  it("sem resultado, mostra a mensagem com o termo buscado", async () => {
    ticketService.listar.mockResolvedValue([]);
    renderizar("/tickets?q=impressora");

    expect(await screen.findByText('Nenhum chamado encontrado para "impressora".')).toBeInTheDocument();
  });

  it("o botão de limpar apaga a busca", async () => {
    renderizar("/tickets?q=vpn");
    await waitFor(() => expect(ultimaBusca().q).toBe("vpn"));

    fireEvent.click(screen.getByRole("button", { name: "Limpar busca" }));

    expect(campoBusca()).toHaveValue("");
    await waitFor(() => expect(ultimaBusca()).toEqual({ ordem: "antigos" }));
  });

  it("buscar volta para a página 1", async () => {
    renderizar();
    await screen.findByText("Página 1 de 3 — 25 registros");
    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(screen.getByText("Página 2 de 3 — 25 registros")).toBeInTheDocument();

    fireEvent.change(campoBusca(), { target: { value: "TI" } });

    expect(await screen.findByText("Página 1 de 3 — 25 registros")).toBeInTheDocument();
    await waitFor(() => expect(ultimaBusca().q).toBe("TI"));
  });
});
