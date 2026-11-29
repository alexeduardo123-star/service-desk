import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ticketService from "../services/ticketService";
import departamentoService from "../services/departamentoService";
import TicketCard from "../components/TicketCard";
import CabecalhoPagina from "../components/CabecalhoPagina";
import LinkBotao from "../components/LinkBotao";
import { Carregando, ErroCarregar, Vazio } from "../components/Estados";
import SelectField from "../components/SelectField";
import { StatusTicket } from "../enum/StatusTicket";
import { STATUS_LABEL } from "../constants/labels";
import Paginacao from "../components/Paginacao";
import { paginar } from "../utils/paginar";
import { lerPreferencias } from "../utils/preferencias";
import { ROTULO_SETOR_RESPONSAVEL, TODOS_OS_SETORES, opcoesSetor } from "../utils/setor";
import { useDebounce } from "../hooks/useDebounce";
import CampoBusca from "../components/CampoBusca";
import { ATRASO_BUSCA, PLACEHOLDER_BUSCA, comParametros, textoVazioDaBusca } from "../utils/buscaChamados";

const ORDENS = [
  { value: "antigos", label: "Mais antigos primeiro" },
  { value: "recentes", label: "Mais recentes primeiro" },
];

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  // Os filtros ficam na URL (/tickets?q=vpn&status=ABERTO&departamentoId=1):
  // recarregar a página ou mandar o link mantém a mesma lista.
  const [params, setParams] = useSearchParams();
  const statusFiltro = Object.values(StatusTicket).includes(params.get("status")) ? params.get("status") : "";
  // Setor responsável pelo atendimento (Ticket.departamentoId), filtrado na API.
  const setorFiltro = params.get("departamentoId") ?? "";
  // Padrão: quem está esperando há mais tempo aparece primeiro. A ordenação é
  // feita pelo backend (?ordem=), que também joga os fechados para o fim.
  const ordem = params.get("ordem") === "recentes" ? "recentes" : "antigos";
  // Busca por número, palavras e pessoas, feita pela API (?q=).
  const q = params.get("q") ?? "";
  const [departamentos, setDepartamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [falhou, setFalhou] = useState(false);
  // Incrementado pelo "Tentar de novo" para refazer a busca.
  const [tentativa, setTentativa] = useState(0);
  const [pagina, setPagina] = useState(1);

  // O campo de busca é atualizado na hora; a URL (e a API), só depois de uma
  // pausa na digitação.
  const [textoBusca, setTextoBusca] = useState(q);
  const buscaAtrasada = useDebounce(textoBusca.trim(), ATRASO_BUSCA);
  // Se a URL mudar por fora (busca rápida do topo, voltar do navegador), o
  // campo acompanha.
  const [qExibido, setQExibido] = useState(q);
  if (q !== qExibido) {
    setQExibido(q);
    setTextoBusca(q);
  }

  // Qualquer filtro novo volta para a primeira página.
  const chaveFiltros = `${statusFiltro}|${setorFiltro}|${ordem}|${q}`;
  const [chaveAnterior, setChaveAnterior] = useState(chaveFiltros);
  if (chaveFiltros !== chaveAnterior) {
    setChaveAnterior(chaveFiltros);
    setPagina(1);
  }

  function atualizarFiltros(mudancas) {
    setParams((atuais) => comParametros(atuais, mudancas), { replace: true });
  }

  useEffect(() => {
    setParams((atuais) => ((atuais.get("q") ?? "") === buscaAtrasada ? atuais : comParametros(atuais, { q: buscaAtrasada })), {
      replace: true,
    });
  }, [buscaAtrasada, setParams]);

  useEffect(() => {
    // Só a resposta da busca mais recente vale: trocando status e setor em
    // sequência, uma resposta atrasada (ex.: "Aberto" sem setor) não pode
    // sobrescrever a lista de "Aberto + TI".
    let atual = true;
    // Agendada como microtask para não disparar setState de forma síncrona
    // dentro do corpo do efeito (react-hooks/set-state-in-effect).
    Promise.resolve().then(() => atual && setCarregando(true));
    ticketService
      .listar({
        ordem,
        ...(statusFiltro ? { status: statusFiltro } : {}),
        ...(setorFiltro ? { departamentoId: setorFiltro } : {}),
        ...(q ? { q } : {}),
      })
      .then((lista) => {
        if (!atual) return;
        setTickets(lista);
        setFalhou(false);
      })
      .catch(() => atual && setFalhou(true))
      .finally(() => atual && setCarregando(false));
    return () => {
      atual = false;
    };
  }, [statusFiltro, setorFiltro, ordem, q, tentativa]);

  useEffect(() => {
    departamentoService.listar().then(setDepartamentos).catch(() => {});
  }, []);

  function mudarFiltro(status) {
    atualizarFiltros({ status });
  }

  function mudarSetor(setor) {
    atualizarFiltros({ departamentoId: setor });
  }

  function mudarOrdem(novaOrdem) {
    atualizarFiltros({ ordem: novaOrdem === "recentes" ? "recentes" : "" });
  }

  const { itens, ...paginacao } = paginar(tickets, pagina, lerPreferencias().itensPorPagina);

  return (
    <div>
      <CabecalhoPagina titulo="Chamados">
        <LinkBotao to="/tickets/novo">Novo chamado</LinkBotao>
      </CabecalhoPagina>

      <CampoBusca
        label="Buscar chamados"
        className="mb-4 max-w-xl"
        value={textoBusca}
        onChange={setTextoBusca}
        placeholder={PLACEHOLDER_BUSCA}
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filtrar por status" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={statusFiltro === ""}
            onClick={() => mudarFiltro("")}
            className={`rounded-full px-3 py-1 text-xs font-medium ${statusFiltro === "" ? "bg-gray-800 text-white" : "bg-gray-200 text-gray-700"}`}
          >
            Todos
          </button>
          {Object.values(StatusTicket).map((status) => (
            <button
              type="button"
              key={status}
              aria-pressed={statusFiltro === status}
              onClick={() => mudarFiltro(status)}
              className={`rounded-full px-3 py-1 text-xs font-medium ${statusFiltro === status ? "bg-gray-800 text-white" : "bg-gray-200 text-gray-700"}`}
            >
              {STATUS_LABEL[status]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-end">
          <SelectField
            label={ROTULO_SETOR_RESPONSAVEL}
            className="py-1"
            placeholder={TODOS_OS_SETORES}
            value={setorFiltro}
            onChange={(e) => mudarSetor(e.target.value)}
            options={opcoesSetor(departamentos)}
          />
          <SelectField
            aria-label="Ordenar chamados"
            className="py-1"
            value={ordem}
            onChange={(e) => mudarOrdem(e.target.value)}
            options={ORDENS}
          />
        </div>
      </div>

      {carregando ? (
        <Carregando />
      ) : falhou ? (
        <ErroCarregar texto="Não foi possível carregar os chamados." onTentarDeNovo={() => setTentativa((t) => t + 1)} />
      ) : tickets.length === 0 ? (
        <Vazio texto={textoVazioDaBusca(q)} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {itens.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      )}

      {!carregando && !falhou && <Paginacao {...paginacao} onChange={setPagina} />}
    </div>
  );
}
