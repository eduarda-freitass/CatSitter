
const { Gato } = require("../models");
const filtrarCampos = require("../utils/filtrarCampos");

const CAMPOS_EDITAVEIS = ["nome", "idade", "raca", "peso", "observacoes"];

const verificarCliente = (req, res) => {
    if (req.usuario.tipo !== "cliente") {
        res.status(403).json({
            erro: "Apenas tutores podem acessar os gatos."
        });

        return false;
    }

    return true;
};

const listar = async (req, res) => {
    if (!verificarCliente(req, res)) return;

    const gatos = await Gato.findAll({
        where: { clienteId: req.usuario.id }
    });

    res.status(200).json(gatos);
};

const buscarPorId = async (req, res) => {
    if (!verificarCliente(req, res)) return;

    const gato = await Gato.findOne({
        where: {
            id: req.params.id,
            clienteId: req.usuario.id
        }
    });

    if (!gato) {
        return res.status(404).json({
            erro: "Gato não encontrado."
        });
    }

    res.status(200).json(gato);
};

const criar = async (req, res) => {
    if (!verificarCliente(req, res)) return;

    const { nome, idade, raca, peso, observacoes } = req.body;

    if (!nome || idade === undefined || !raca) {
        return res.status(400).json({
            erro: "Nome, idade e raça são obrigatórios."
        });
    }

    if (idade < 0) {
        return res.status(400).json({
            erro: "A idade não pode ser negativa."
        });
    }

    const gato = await Gato.create({
        nome,
        idade,
        raca,
        peso,
        observacoes,
        clienteId: req.usuario.id
    });

    res.status(201).json(gato);
};

const atualizar = async (req, res) => {
    if (!verificarCliente(req, res)) return;

    const gato = await Gato.findOne({
        where: {
            id: req.params.id,
            clienteId: req.usuario.id
        }
    });

    if (!gato) {
        return res.status(404).json({
            erro: "Gato não encontrado."
        });
    }

    await gato.update(filtrarCampos(req.body, CAMPOS_EDITAVEIS));

    res.status(200).json(gato);
};

const excluir = async (req, res) => {
    if (!verificarCliente(req, res)) return;

    const gato = await Gato.findOne({
        where: {
            id: req.params.id,
            clienteId: req.usuario.id
        }
    });

    if (!gato) {
        return res.status(404).json({
            erro: "Gato não encontrado."
        });
    }

    await gato.destroy();

    res.status(204).send();
};

module.exports = {
    listar,
    buscarPorId,
    criar,
    atualizar,
    excluir
};
