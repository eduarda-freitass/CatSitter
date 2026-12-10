
require("dotenv").config();

if (!process.env.JWT_SECRET) {
    console.error("Defina JWT_SECRET no .env (veja .env.example).");
    process.exit(1);
}

const app = require("./app");
const sequelize = require("./database/database");

const atualizarBanco = require("./database/atualizar");

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
    try {
        await sequelize.authenticate();

        console.log("Banco de dados conectado.");

        await atualizarBanco();

        console.log("Tabelas criadas com sucesso.");

        app.listen(PORT, () => {
            console.log(`CatSitter API rodando em http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Erro ao iniciar servidor:", error);
    }
}

iniciarServidor();
