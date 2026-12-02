const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = process.env.JWT_SECRET || "segredo-de-teste";

const gerarToken = (id, tipo) =>
    jwt.sign({ id, tipo }, process.env.JWT_SECRET, { expiresIn: "1h" });

const authHeader = (id, tipo) => `Bearer ${gerarToken(id, tipo)}`;

module.exports = { gerarToken, authHeader };
