-- AlterTable
-- Categoria passa a pertencer a um setor (o setor responsável que a atende).
-- Opcional no banco: categoria sem setor vale para todos os setores.
ALTER TABLE "categorias" ADD COLUMN "departamentoId" INTEGER;

-- Liga as categorias que já existem ao setor certo, pelo nome (ids variam de
-- um banco para outro). O que não estiver na lista fica sem setor.
UPDATE "categorias" AS c
SET "departamentoId" = d."id"
FROM "departamentos" AS d
WHERE c."departamentoId" IS NULL
  AND d."nome" = CASE c."nome"
    WHEN 'Hardware' THEN 'TI'
    WHEN 'Software' THEN 'TI'
    WHEN 'Rede' THEN 'TI'
    WHEN 'Acessos' THEN 'TI'
    WHEN 'Impressoras' THEN 'TI'
    WHEN 'Compras e aquisições' THEN 'Financeiro'
    WHEN 'Financeiro e pagamentos' THEN 'Financeiro'
    WHEN 'Departamento pessoal' THEN 'RH'
    WHEN 'Vendas e clientes' THEN 'Comercial'
    WHEN 'Entregas e estoque' THEN 'Logística'
    WHEN 'Administrativo' THEN 'Diretoria'
  END;

-- CreateIndex
CREATE INDEX "categorias_departamentoId_idx" ON "categorias"("departamentoId");

-- CreateIndex
CREATE UNIQUE INDEX "categorias_departamentoId_nome_key" ON "categorias"("departamentoId", "nome");

-- AddForeignKey
ALTER TABLE "categorias" ADD CONSTRAINT "categorias_departamentoId_fkey" FOREIGN KEY ("departamentoId") REFERENCES "departamentos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
