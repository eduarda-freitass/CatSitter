
const { Solicitacao, Gato, Cuidador, Cliente } = require("../models");
const { Op } = require("sequelize");
const filtrarCampos = require("../utils/filtrarCampos");

const CAMPOS_EDITAVEIS = [
    "dataVisita",
    "horario",
    "servicos",
    "observacoes",
    "valor"
];

const REGEX_DATA = /^\d{4}-\d{2}-\d{2}$/;
const REGEX_HORARIO = /^([01]\d|2[0-3]):[0-5]\d$/;

// Só valida os campos informados; devolve a mensagem de erro ou null.
const validarDataEHorario = ({ dataVisita, horario }) => {
    if (
        dataVisita !== undefined &&
        (!REGEX_DATA.test(dataVisita) || Number.isNaN(Date.parse(dataVisita)))
    ) {
        return "A data deve estar no formato AAAA-MM-DD.";
    }

    if (horario !== undefined && !REGEX_HORARIO.test(horario)) {
        return "O horário deve estar no formato HH:MM.";
    }

    return null;
};

// Dados do cuidador que o tutor pode ver (sem e-mail).
const ATRIBUTOS_CUIDADOR = ["id", "nome", "telefone", "valorVisita", "experiencia"];

const buscarSolicitacao = async (id) => {
    return await Solicitacao.findByPk(id, {
        include: [
            {
                model: Gato,
                include: [
                    {
                        model: Cliente,
                        attributes: ["id", "nome", "telefone"]
                    }
                ]
            },
            { model: Cuidador, attributes: ATRIBUTOS_CUIDADOR }
        ]
    });
};

// O telefone do tutor só aparece para o cuidador que aceitou a visita.
const ocultarTelefoneDoTutor = (solicitacao, usuario) => {
    const dados = solicitacao.toJSON();
    const tutor = dados.Gato && dados.Gato.Cliente;

    if (
        tutor &&
        usuario.tipo === "cuidador" &&
        dados.cuidadorId !== usuario.id
    ) {
        delete tutor.telefone;
    }

    return dados;
};

const tutorDono = (solicitacao, usuarioId) => {
    return solicitacao.Gato &&
        solicitacao.Gato.clienteId === usuarioId;
};

// Lista as solicitações conforme o tipo de usuário
const listar = async (req, res) => {
    let solicitacoes;

    if (req.usuario.tipo === "cuidador") {
        // Todos os cuidadores podem visualizar solicitações pendentes.
        // Cada cuidador também visualiza seus próprios atendimentos.
        solicitacoes = await Solicitacao.findAll({
            where: {
                [Op.or]: [
                    { status: "PENDENTE" },
                    { cuidadorId: req.usuario.id }
                ]
            },
            order: [["createdAt", "DESC"]],
            include: [
                {
                    model: Gato,
                    include: [
                        { model: Cliente, attributes: ["id", "nome"] }
                    ]
                }
            ]
        });

    } else if (req.usuario.tipo === "cliente") {
        solicitacoes = await Solicitacao.findAll({
            order: [["createdAt", "DESC"]],
            include: [
                {
                    model: Gato,
                    where: { clienteId: req.usuario.id }
                },
                { model: Cuidador, attributes: ATRIBUTOS_CUIDADOR }
            ]
        });

    } else {
        return res.status(403).json({
            erro: "Acesso não permitido."
        });
    }

    res.status(200).json(solicitacoes);
};

// Busca uma solicitação específica
const buscarPorId = async (req, res) => {
    const solicitacao = await buscarSolicitacao(req.params.id);

    if (!solicitacao) {
        return res.status(404).json({
            erro: "Solicitação não encontrada."
        });
    }

    const eTutor =
        req.usuario.tipo === "cliente" &&
        tutorDono(solicitacao, req.usuario.id);

    const eCuidador =
        req.usuario.tipo === "cuidador" &&
        (
            solicitacao.status === "PENDENTE" ||
            solicitacao.cuidadorId === req.usuario.id
        );

    if (!eTutor && !eCuidador) {
        return res.status(403).json({
            erro: "Acesso não permitido."
        });
    }

    res.status(200).json(ocultarTelefoneDoTutor(solicitacao, req.usuario));
};

// Tutor publica uma solicitação no feed
const criar = async (req, res) => {
    if (req.usuario.tipo !== "cliente") {
        return res.status(403).json({
            erro: "Apenas tutores podem criar solicitações."
        });
    }

    const {
        dataVisita,
        horario,
        servicos,
        observacoes,
        valor,
        gatoId
    } = req.body;

    if (
        !dataVisita ||
        !horario ||
        !servicos ||
        valor === undefined ||
        !gatoId
    ) {
        return res.status(400).json({
            erro: "Data, horário, serviços, valor e gatoId são obrigatórios."
        });
    }

    if (
        !Number.isFinite(Number(valor)) ||
        Number(valor) <= 0
    ) {
        return res.status(400).json({
            erro: "O valor deve ser maior que zero."
        });
    }

    const erroDataHora = validarDataEHorario({ dataVisita, horario });

    if (erroDataHora) {
        return res.status(400).json({ erro: erroDataHora });
    }

    const gato = await Gato.findByPk(gatoId);

    if (!gato) {
        return res.status(404).json({
            erro: "Gato não encontrado."
        });
    }

    if (gato.clienteId !== req.usuario.id) {
        return res.status(403).json({
            erro: "Você só pode solicitar serviços para seus próprios gatos."
        });
    }

    const solicitacao = await Solicitacao.create({
        dataVisita,
        horario,
        servicos,
        observacoes,
        valor,
        gatoId,
        cuidadorId: null,
        status: "PENDENTE"
    });

    res.status(201).json(solicitacao);
};

// Tutor atualiza uma solicitação pendente
const atualizar = async (req, res) => {
    if (req.usuario.tipo !== "cliente") {
        return res.status(403).json({
            erro: "Acesso não permitido."
        });
    }

    const solicitacao = await buscarSolicitacao(req.params.id);

    if (!solicitacao) {
        return res.status(404).json({
            erro: "Solicitação não encontrada."
        });
    }

    if (!tutorDono(solicitacao, req.usuario.id)) {
        return res.status(403).json({
            erro: "Acesso não permitido."
        });
    }

    if (solicitacao.status !== "PENDENTE") {
        return res.status(409).json({
            erro: "Somente solicitações pendentes podem ser alteradas."
        });
    }

    const campos = filtrarCampos(
        req.body,
        CAMPOS_EDITAVEIS
    );

    if (
        campos.valor !== undefined &&
        (
            !Number.isFinite(Number(campos.valor)) ||
            Number(campos.valor) <= 0
        )
    ) {
        return res.status(400).json({
            erro: "O valor deve ser maior que zero."
        });
    }

    const erroDataHora = validarDataEHorario(campos);

    if (erroDataHora) {
        return res.status(400).json({ erro: erroDataHora });
    }

    await solicitacao.update(campos);

    res.status(200).json(solicitacao);
};

// Tutor exclui uma solicitação pendente
const excluir = async (req, res) => {
    if (req.usuario.tipo !== "cliente") {
        return res.status(403).json({
            erro: "Acesso não permitido."
        });
    }

    const solicitacao = await buscarSolicitacao(req.params.id);

    if (!solicitacao) {
        return res.status(404).json({
            erro: "Solicitação não encontrada."
        });
    }

    if (!tutorDono(solicitacao, req.usuario.id)) {
        return res.status(403).json({
            erro: "Acesso não permitido."
        });
    }

    if (solicitacao.status !== "PENDENTE") {
        return res.status(409).json({
            erro: "Somente solicitações pendentes podem ser excluídas."
        });
    }

    await solicitacao.destroy();

    res.status(204).send();
};

// Cuidador aceita uma solicitação do feed
const aceitar = async (req, res) => {
    if (req.usuario.tipo !== "cuidador") {
        return res.status(403).json({
            erro: "Apenas cuidadores podem aceitar solicitações."
        });
    }

    const cuidador = await Cuidador.findByPk(req.usuario.id);

    if (!cuidador) {
        return res.status(404).json({
            erro: "Cuidador não encontrado."
        });
    }

    // Um cuidador não pode aceitar duas solicitações na mesma data e horário.
    // Só verifica se a solicitação ainda está pendente, para não acusar
    // conflito com ela mesma quando o cuidador a aceita de novo.
    const alvo = await Solicitacao.findByPk(req.params.id);

    if (alvo && alvo.status === "PENDENTE") {
        const conflito = await Solicitacao.findOne({
            where: {
                cuidadorId: req.usuario.id,
                dataVisita: alvo.dataVisita,
                horario: alvo.horario,
                status: "ACEITA"
            }
        });

        if (conflito) {
            return res.status(409).json({
                erro: "Cuidador já possui uma solicitação nesse dia e horário."
            });
        }
    }

    // A atualização condicional impede que dois cuidadores
    // aceitem a mesma solicitação simultaneamente.
    const [quantidade] = await Solicitacao.update(
        {
            cuidadorId: req.usuario.id,
            status: "ACEITA"
        },
        {
            where: {
                id: req.params.id,
                status: "PENDENTE",
                cuidadorId: null
            }
        }
    );

    if (quantidade === 0) {
        const solicitacao = await Solicitacao.findByPk(req.params.id);

        if (!solicitacao) {
            return res.status(404).json({
                erro: "Solicitação não encontrada."
            });
        }

        return res.status(409).json({
            erro: "Essa solicitação já foi aceita ou não está disponível."
        });
    }

    const solicitacaoAtualizada = await buscarSolicitacao(req.params.id);

    res.status(200).json(
        ocultarTelefoneDoTutor(solicitacaoAtualizada, req.usuario)
    );
};

// Cuidador conclui um atendimento aceito
const concluir = async (req, res) => {
    if (req.usuario.tipo !== "cuidador") {
        return res.status(403).json({
            erro: "Acesso não permitido."
        });
    }

    const solicitacao = await Solicitacao.findByPk(req.params.id);

    if (!solicitacao) {
        return res.status(404).json({
            erro: "Solicitação não encontrada."
        });
    }

    if (solicitacao.cuidadorId !== req.usuario.id) {
        return res.status(403).json({
            erro: "Você não pode concluir uma solicitação de outro cuidador."
        });
    }

    if (solicitacao.status !== "ACEITA") {
        return res.status(409).json({
            erro: "A solicitação precisa estar aceita para ser concluída."
        });
    }

    await solicitacao.update({
        status: "CONCLUIDA"
    });

    res.status(200).json(solicitacao);
};

// Tutor ou cuidador cancela uma solicitação
const cancelar = async (req, res) => {
    const solicitacao = await buscarSolicitacao(req.params.id);

    if (!solicitacao) {
        return res.status(404).json({
            erro: "Solicitação não encontrada."
        });
    }

    const eTutor =
        req.usuario.tipo === "cliente" &&
        tutorDono(solicitacao, req.usuario.id);

    const eCuidador =
        req.usuario.tipo === "cuidador" &&
        solicitacao.cuidadorId === req.usuario.id;

    if (!eTutor && !eCuidador) {
        return res.status(403).json({
            erro: "Acesso não permitido."
        });
    }

    if (
        solicitacao.status !== "PENDENTE" &&
        solicitacao.status !== "ACEITA"
    ) {
        return res.status(409).json({
            erro: "Essa solicitação não pode ser cancelada."
        });
    }

    await solicitacao.update({
        status: "CANCELADA"
    });

    res.status(200).json(solicitacao);
};

module.exports = {
    listar,
    buscarPorId,
    criar,
    atualizar,
    excluir,
    aceitar,
    concluir,
    cancelar
};
