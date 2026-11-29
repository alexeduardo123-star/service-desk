"use strict";

// Equivalente a prisma/migrations/20261129120000_add_setor_categoria.
//
// categorias.departamentoId: setor responsável que atende a categoria. Ao abrir
// um chamado só aparecem as categorias do setor escolhido. Opcional: as
// categorias que já existem são ligadas ao setor pelo nome; o resto fica sem
// setor (vale para todos).

const SETOR_POR_CATEGORIA = {
  Hardware: "TI",
  Software: "TI",
  Rede: "TI",
  Acessos: "TI",
  Impressoras: "TI",
  "Compras e aquisições": "Financeiro",
  "Financeiro e pagamentos": "Financeiro",
  "Departamento pessoal": "RH",
  "Vendas e clientes": "Comercial",
  "Entregas e estoque": "Logística",
  Administrativo: "Diretoria",
};

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("categorias", "departamentoId", {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: "departamentos", key: "id" },
      onDelete: "RESTRICT",
      onUpdate: "CASCADE",
    });

    for (const [categoria, setor] of Object.entries(SETOR_POR_CATEGORIA)) {
      await queryInterface.sequelize.query(
        `UPDATE "categorias" AS c SET "departamentoId" = d."id"
         FROM "departamentos" AS d
         WHERE c."departamentoId" IS NULL AND c."nome" = :categoria AND d."nome" = :setor`,
        { replacements: { categoria, setor } }
      );
    }

    await queryInterface.addIndex("categorias", ["departamentoId"], { name: "categorias_departamentoId_idx" });
    await queryInterface.addIndex("categorias", ["departamentoId", "nome"], {
      name: "categorias_departamentoId_nome_key",
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex("categorias", "categorias_departamentoId_nome_key");
    await queryInterface.removeIndex("categorias", "categorias_departamentoId_idx");
    await queryInterface.removeColumn("categorias", "departamentoId");
  },
};
