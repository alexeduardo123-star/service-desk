import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Busca rápida do topo: de qualquer tela, Enter leva para a lista de chamados já
// filtrada (/tickets?q=...). Ex.: "#123", "vpn", "juliana".
export default function BuscaRapida() {
  const [texto, setTexto] = useState("");
  const navigate = useNavigate();

  function buscar(e) {
    e.preventDefault();
    const termo = texto.trim();
    if (!termo) return;
    navigate(`/tickets?q=${encodeURIComponent(termo)}`);
    setTexto("");
  }

  return (
    <form role="search" onSubmit={buscar} className="hidden min-w-0 flex-1 justify-center px-2 lg:flex">
      <label htmlFor="busca-rapida" className="sr-only">
        Buscar chamado
      </label>
      <input
        id="busca-rapida"
        type="search"
        value={texto}
        maxLength={100}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Buscar chamado (nº ou palavra) e Enter"
        className="w-full max-w-sm rounded-md border border-gray-300 bg-gray-50 px-3 py-1.5 text-sm text-gray-800 placeholder:text-gray-500 focus:border-blue-600 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      />
    </form>
  );
}
