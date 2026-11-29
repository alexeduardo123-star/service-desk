import { useEffect, useState } from "react";
import CrudTable from "../components/CrudTable";
import categoriaService from "../services/categoriaService";
import departamentoService from "../services/departamentoService";
import { opcoesSetor } from "../utils/setor";

const colunas = [
  { key: "nome", label: "Nome" },
  // Categoria sem setor é cadastro antigo: vale para todos até alguém escolher o setor.
  { key: "departamento", label: "Setor", render: (item) => item.departamento?.nome ?? "Todos (sem setor)" },
  { key: "descricao", label: "Descrição" },
  { key: "exigeAprovacao", label: "Aprovação", render: (item) => (item.exigeAprovacao ? "Exige gestor" : "-") },
];

function validar(form) {
  return form.departamentoId ? {} : { departamentoId: "Informe o setor da categoria" };
}

export default function Categorias() {
  const [departamentos, setDepartamentos] = useState([]);

  useEffect(() => {
    departamentoService.listar().then(setDepartamentos).catch(() => {});
  }, []);

  const campos = [
    { name: "nome", label: "Nome", required: true },
    {
      name: "departamentoId",
      label: "Setor",
      type: "select",
      numeric: true,
      required: true,
      options: opcoesSetor(departamentos),
    },
    { name: "descricao", label: "Descrição" },
    {
      name: "exigeAprovacao",
      label: "Exige aprovação do gestor",
      type: "checkbox",
      default: false,
      descricao: "Chamados desta categoria só são atendidos depois que o gestor do setor do solicitante aprovar",
    },
  ];

  return <CrudTable titulo="Categorias" colunas={colunas} campos={campos} service={categoriaService} validar={validar} />;
}
