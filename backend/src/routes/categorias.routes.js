import { Router } from "express";
import * as controller from "../controllers/categorias.controller.js";
import { authMiddleware, requirePermissao } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { validateId } from "../middlewares/validateId.js";
import { categoriaSchema } from "../schemas/categoria.schema.js";

const router = Router();

router.use(authMiddleware);

router.get("/", controller.listar);
router.get("/:id", validateId, controller.buscar);
router.post("/", requirePermissao("cadastros.gerenciar"), validate(categoriaSchema), controller.criar);
router.put("/:id", requirePermissao("cadastros.gerenciar"), validateId, validate(categoriaSchema), controller.atualizar);
router.delete("/:id", requirePermissao("cadastros.gerenciar"), validateId, controller.excluir);

export default router;
