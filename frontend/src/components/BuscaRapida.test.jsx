import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import BuscaRapida from "./BuscaRapida";

function Endereco() {
  const { pathname, search } = useLocation();
  return <p data-testid="endereco">{`${pathname}${search}`}</p>;
}

function renderizar() {
  return render(
    <MemoryRouter initialEntries={["/home"]}>
      <BuscaRapida />
      <Routes>
        <Route path="*" element={<Endereco />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("BuscaRapida", () => {
  it("Enter leva para a lista de chamados com a busca", () => {
    renderizar();
    const campo = screen.getByRole("searchbox", { name: "Buscar chamado" });

    fireEvent.change(campo, { target: { value: " #42 " } });
    fireEvent.submit(campo);

    expect(screen.getByTestId("endereco")).toHaveTextContent("/tickets?q=%2342");
    expect(campo).toHaveValue("");
  });

  it("busca vazia não sai da tela", () => {
    renderizar();
    fireEvent.submit(screen.getByRole("searchbox", { name: "Buscar chamado" }));

    expect(screen.getByTestId("endereco")).toHaveTextContent("/home");
  });
});
