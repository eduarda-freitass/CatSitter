
const jwt = require("jsonwebtoken");

const autenticar = (req, res, next) => {
    const autorizacao = req.headers.authorization;

    if (!autorizacao || !autorizacao.startsWith("Bearer ")) {
        return res.status(401).json({
            erro: "Token não informado."
        });
    }

    const token = autorizacao.split(" ")[1];

    try {
        const dados = jwt.verify(token, process.env.JWT_SECRET);

        req.usuario = dados;

        next();
    } catch {
        return res.status(401).json({
            erro: "Token inválido ou expirado."
        });
    }
};

module.exports = autenticar;
