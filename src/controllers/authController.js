
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Cliente, Cuidador } = require("../models");

const login = async (req, res) => {
    const { email, senha, tipo } = req.body;

    if (!email || !senha || !tipo) {
        return res.status(400).json({
            erro: "Email, senha e tipo de usuário são obrigatórios."
        });
    }

    const Usuario = tipo === "cliente"
        ? Cliente
        : tipo === "cuidador"
            ? Cuidador
            : null;

    if (!Usuario) {
        return res.status(400).json({
            erro: "Tipo de usuário inválido."
        });
    }

    const usuario = await Usuario.unscoped().findOne({
        where: { email }
    });

    if (!usuario) {
        return res.status(401).json({
            erro: "Email ou senha incorretos."
        });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
        return res.status(401).json({
            erro: "Email ou senha incorretos."
        });
    }

    const token = jwt.sign(
        {
            id: usuario.id,
            tipo
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );

    return res.status(200).json({
        mensagem: "Login realizado com sucesso.",
        token,
        usuario: usuario.toJSON()
    });
};

module.exports = { login };
