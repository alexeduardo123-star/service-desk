import prisma from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { filtroCategorias } from "../utils/categoriaSetor.js";

const include = { departamento: { select: { id: true, nome: true } } };

const MSG_DUPLICADA = "Já existe uma categoria com esse nome neste setor";

// GET /categorias?departamentoId= -> categorias do setor (e as sem setor).
export const listar = asyncHandler(async (req, res) => {
  const categorias = await prisma.categoria.findMany({
    where: filtroCategorias(req.query),
    include,
    orderBy: [{ departamento: { nome: "asc" } }, { nome: "asc" }],
  });
  res.json(categorias);
});

export const buscar = asyncHandler(async (req, res) => {
  const categoria = await prisma.categoria.findUnique({ where: { id: Number(req.params.id) }, include });
  if (!categoria) return res.status(404).json({ erro: "Categoria não encontrada" });
  res.json(categoria);
});

async function salvar(res, operacao) {
  try {
    return await operacao();
  } catch (err) {
    if (err.code === "P2002") {
      res.status(409).json({ erro: MSG_DUPLICADA });
      return null;
    }
    if (err.code === "P2003") {
      res.status(400).json({ erro: "Setor inválido" });
      return null;
    }
    throw err;
  }
}

export const criar = asyncHandler(async (req, res) => {
  const categoria = await salvar(res, () => prisma.categoria.create({ data: req.body, include }));
  if (categoria) res.status(201).json(categoria);
});

export const atualizar = asyncHandler(async (req, res) => {
  const categoria = await salvar(res, () =>
    prisma.categoria.update({ where: { id: Number(req.params.id) }, data: req.body, include })
  );
  if (categoria) res.json(categoria);
});

export const excluir = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const chamados = await prisma.ticket.count({ where: { categoriaId: id } });
  if (chamados > 0) {
    return res.status(409).json({ erro: `Não é possível excluir: a categoria tem ${chamados} chamado(s) vinculado(s)` });
  }
  await prisma.categoria.delete({ where: { id } });
  res.status(204).send();
});
