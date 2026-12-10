const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const openapi = require("./docs/openapi");
const tratarErros = require("./middlewares/tratarErros");
const { registrar, rotasMonitor, MONITOR_LIGADO } = require("./middlewares/monitor");

const app = express();

// Antes do cors(): outros sites não podem ler o monitor.
if (MONITOR_LIGADO) app.use("/monitor", rotasMonitor);

app.use(registrar);
app.use(cors());
app.use(express.json());

app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));
app.use("/clientes", require("./routes/clienteRoutes"));
app.use("/cuidadores", require("./routes/cuidadorRoutes"));
app.use("/gatos", require("./routes/gatoRoutes"));
app.use("/solicitacoes", require("./routes/solicitacaoRoutes"));
app.use("/auth", require("./routes/authRoutes"));

app.use((req, res) => {
    res.status(404).json({
        erro: "Rota não encontrada."
    });
});

// Precisa ficar por último para receber os erros de todas as rotas.
app.use(tratarErros);

module.exports = app;