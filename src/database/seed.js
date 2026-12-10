// Dados de demonstração. Pode rodar várias vezes: não duplica nada.
//   npm run seed
require("dotenv").config();

const sequelize = require("./database");
const atualizarBanco = require("./atualizar");
const { Cliente, Cuidador, Gato, Solicitacao } = require("../models");

const SENHA = "123456";

const diaDaquiA = (dias) => {
    const data = new Date();
    data.setDate(data.getDate() + dias);

    // data local: toISOString() pularia um dia à noite no Brasil
    return data.toLocaleDateString("sv-SE");
};

async function obterOuCriar(Modelo, email, dados) {
    const existente = await Modelo.findOne({ where: { email } });

    return existente || Modelo.create({ email, senha: SENHA, ...dados });
}

async function semear() {
    await atualizarBanco();

    const tutor = await obterOuCriar(Cliente, "tutor@catsitter.com", {
        nome: "Maria Souza",
        telefone: "88999990001"
    });

    const cuidador = await obterOuCriar(Cuidador, "cuidador@catsitter.com", {
        nome: "Carlos Lima",
        telefone: "88999990002",
        experiencia: "5 anos cuidando de gatos, incluindo idosos e filhotes.",
        valorVisita: 50
    });

    if (await Gato.count({ where: { clienteId: tutor.id } }) > 0) {
        console.log("Dados de demonstração já existem. Nada a fazer.");
        return;
    }

    const mel = await Gato.create({
        nome: "Mel",
        idade: 3,
        raca: "SRD",
        peso: 4.2,
        observacoes: "Gosta de brincar com bolinhas.",
        clienteId: tutor.id
    });

    const thor = await Gato.create({
        nome: "Thor",
        idade: 7,
        raca: "Persa",
        peso: 5.8,
        observacoes: "Toma remédio de manhã.",
        clienteId: tutor.id
    });

    const luna = await Gato.create({
        nome: "Luna",
        idade: 1,
        raca: "Siamês",
        peso: 3.1,
        observacoes: "Filhote medrosa, se esconde embaixo da cama.",
        clienteId: tutor.id
    });

    // [dia, horário, duração, status, gato, valor, serviços]
    // Os horários de hoje são pensados para uma apresentação entre 15:30 e 17:30.
    const visitas = [
        // já terminaram: o cuidador pode concluir ao vivo
        [0, "14:00", 30, "ACEITA", mel, 45, "Alimentação e água fresca"],
        [0, "14:45", 45, "ACEITA", thor, 55, "Medicação e brincadeira"],
        // ainda não começou: mostra o aviso de quando poderá concluir
        [0, "18:00", 30, "ACEITA", luna, 40, "Alimentação e companhia"],
        // sobrepõe a das 18:00: aceitar mostra o conflito
        [0, "18:15", 30, "PENDENTE", mel, 45, "Limpeza da caixa"],
        // livre: aceitar funciona
        [0, "19:00", 60, "PENDENTE", thor, 60, "Remédio, alimentação e escovação"],
        [1, "10:00", 30, "ACEITA", mel, 45, "Alimentação"],
        [2, "09:00", 45, "PENDENTE", luna, 50, "Alimentação e limpeza da caixa"],
        [3, "15:00", 60, "PENDENTE", thor, 60, "Medicação e brincadeira"],
        [-1, "17:00", 45, "CONCLUIDA", mel, 50, "Brincadeira e limpeza da caixa"],
        [-3, "08:00", 30, "CONCLUIDA", thor, 45, "Alimentação e água fresca"],
        [-5, "11:00", 30, "CONCLUIDA", luna, 40, "Alimentação"],
        [-2, "16:00", 30, "CANCELADA", mel, 45, "Alimentação"]
    ];

    await Solicitacao.bulkCreate(
        visitas.map(([dia, horario, duracao, status, gato, valor, servicos]) => ({
            dataVisita: diaDaquiA(dia),
            horario,
            duracao,
            status,
            gatoId: gato.id,
            valor,
            servicos,
            cuidadorId: status === "ACEITA" || status === "CONCLUIDA" ? cuidador.id : null
        }))
    );

    console.log("Dados de demonstração criados.");
    console.log(`Tutor:    tutor@catsitter.com / ${SENHA}`);
    console.log(`Cuidador: cuidador@catsitter.com / ${SENHA}`);
}

semear()
    .catch((erro) => {
        console.error("Erro ao criar dados de demonstração:", erro);
        process.exitCode = 1;
    })
    .finally(() => sequelize.close());
