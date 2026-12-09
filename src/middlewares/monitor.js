// Mostra cada requisição no terminal e, com MONITOR=true, na página /monitor.
const express = require("express");

const MONITOR_LIGADO = process.env.MONITOR === "true";
const HOSTS_LOCAIS = ["localhost", "127.0.0.1", "[::1]"];
const historico = [];
const ouvintes = new Set();

// Esconde senha, token e hash em qualquer nível do objeto.
function mascarar(valor) {
    if (Array.isArray(valor)) return valor.map(mascarar);
    if (!valor || typeof valor !== "object") return valor;

    return Object.fromEntries(Object.entries(valor).map(([chave, v]) => (
        [chave, /senha|token|authorization/i.test(chave) ? "***" : mascarar(v)]
    )));
}

function registrar(req, res, next) {
    const inicio = Date.now();
    let resposta;

    if (MONITOR_LIGADO) {
        const json = res.json.bind(res);
        res.json = (corpo) => {
            resposta = corpo;
            return json(corpo);
        };
    }

    res.on("finish", () => {
        const evento = {
            hora: new Date().toLocaleTimeString("pt-BR"),
            metodo: req.method,
            rota: req.originalUrl.split("?")[0],
            status: res.statusCode,
            ms: Date.now() - inicio
        };

        if (process.env.NODE_ENV !== "test") {
            console.log(`${evento.hora}  ${evento.metodo.padEnd(6)} ${evento.rota}  ${evento.status}  ${evento.ms} ms`);
        }

        if (!MONITOR_LIGADO) return;

        // toJSON transforma os models do Sequelize em objetos simples.
        const simples = (v) => (v === undefined ? null : JSON.parse(JSON.stringify(v)));
        const completo = JSON.stringify({
            ...evento,
            envio: mascarar(simples(req.body)),
            resposta: mascarar(simples(resposta))
        });

        historico.push(completo);
        if (historico.length > 50) historico.shift();
        ouvintes.forEach((o) => o.write(`data: ${completo}\n\n`));
    });

    next();
}

const PAGINA = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>CatSitter - requisições</title>
<style>
  body { font-family: system-ui, sans-serif; background: #1e1530; color: #f4efff; margin: 24px; font-size: 18px; }
  details { background: #2c2044; border-radius: 10px; padding: 12px 16px; margin-bottom: 8px; }
  summary { cursor: pointer; font-family: Consolas, monospace; }
  .ok { color: #7ee2a8; } .erro { color: #ff8fa3; }
  pre { white-space: pre-wrap; font-size: 15px; }
</style>
</head>
<body>
<h1>Requisições do app</h1>
<div id="lista"></div>
<script>
  const lista = document.getElementById("lista");
  const fonte = new EventSource("/monitor/eventos");
  fonte.onopen = () => lista.replaceChildren();
  fonte.onmessage = (m) => {
    const e = JSON.parse(m.data);
    const item = document.createElement("details");
    const titulo = document.createElement("summary");
    titulo.className = e.status < 400 ? "ok" : "erro";
    titulo.textContent = [e.hora, e.metodo, e.rota, e.status, e.ms + " ms"].join("   ");
    const corpo = document.createElement("pre");
    corpo.textContent = "Envio: " + JSON.stringify(e.envio, null, 2) +
      "\\n\\nResposta: " + JSON.stringify(e.resposta, null, 2);
    item.append(titulo, corpo);
    lista.prepend(item);
  };
</script>
</body>
</html>`;

const rotasMonitor = express.Router();

// Só o navegador deste computador. A checagem do Host barra um site externo
// que aponte um domínio próprio para 127.0.0.1.
rotasMonitor.use((req, res, next) => {
    const local = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress);
    const host = (req.headers.host || "").replace(/:\d+$/, "");

    if (local && HOSTS_LOCAIS.includes(host)) return next();

    res.status(404).json({ erro: "Rota não encontrada." });
});

rotasMonitor.get("/", (req, res) => res.type("html").send(PAGINA));

rotasMonitor.get("/eventos", (req, res) => {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
    res.write(": ligado\n\n");
    historico.forEach((e) => res.write(`data: ${e}\n\n`));
    ouvintes.add(res);
    req.on("close", () => ouvintes.delete(res));
});

module.exports = { registrar, rotasMonitor, mascarar, MONITOR_LIGADO };
