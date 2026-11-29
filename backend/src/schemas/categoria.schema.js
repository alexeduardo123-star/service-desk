import { z } from "zod";

// Cadastro de categoria. O setor (departamentoId) é obrigatório: é ele que
// decide em quais chamados a categoria aparece.
export const categoriaSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome da categoria").max(80, "O nome deve ter no máximo 80 caracteres"),
  descricao: z
    .string()
    .trim()
    .max(300, "A descrição deve ter no máximo 300 caracteres")
    .optional()
    .nullable()
    .transform((valor) => valor || null),
  exigeAprovacao: z.boolean().optional().default(false),
  departamentoId: z.coerce
    .number({ error: "Informe o setor da categoria" })
    .int("Informe o setor da categoria")
    .positive("Informe o setor da categoria"),
});
