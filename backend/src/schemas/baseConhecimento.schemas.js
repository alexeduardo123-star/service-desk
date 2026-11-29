import { z } from "zod";

// Query strings chegam como texto; "" (campo limpo na tela) vale como ausente.
const vazioComoAusente = (schema) => z.preprocess((v) => (v === "" ? undefined : v), schema);

const categoriaOpcional = vazioComoAusente(
  z.coerce.number({ message: "Categoria inválida" }).int("Categoria inválida").positive("Categoria inválida").optional()
);

const setorOpcional = vazioComoAusente(
  z.coerce.number({ message: "Setor inválido" }).int("Setor inválido").positive("Setor inválido").optional()
);

// GET /base-conhecimento?q=&categoriaId=&departamentoId=
// departamentoId: artigos das categorias daquele setor.
export const listarArtigosQuerySchema = z.object({
  q: vazioComoAusente(
    z.string({ message: "Busca inválida" }).trim().max(100, "A busca deve ter no máximo 100 caracteres").optional()
  ),
  categoriaId: categoriaOpcional,
  departamentoId: setorOpcional,
});

// GET /base-conhecimento/sugestoes?texto=&categoriaId=
export const sugestoesQuerySchema = z.object({
  texto: z
    .string({ message: "Texto inválido" })
    .max(5000, "O texto deve ter no máximo 5000 caracteres")
    .optional()
    .default(""),
  categoriaId: categoriaOpcional,
});
