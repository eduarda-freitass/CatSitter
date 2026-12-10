const { DataTypes } = require("sequelize");
const sequelize = require("./database");
const { Solicitacao } = require("../models");

// O sync() não altera tabelas já criadas: acrescenta a coluna nova sem apagar os dados.
async function atualizarBanco() {
    await sequelize.sync();

    const consulta = sequelize.getQueryInterface();
    const tabela = Solicitacao.getTableName();
    const colunas = await consulta.describeTable(tabela);

    if (!colunas.duracao) {
        await consulta.addColumn(tabela, "duracao", {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 30
        });
    }
}

module.exports = atualizarBanco;
