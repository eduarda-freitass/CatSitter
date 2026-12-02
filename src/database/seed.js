// Dados de demonstração. Pode rodar várias vezes: não duplica nada.
//   npm run seed
require("dotenv").config();

const sequelize = require("./database");
const { Cliente, Cuidador, Gato, Solicitacao } = require("../models");

const SENHA = "123456";

const diaDaquiA = (dias) => {
    const data = new Date();
    data.setDate(data.getDate() + dias);

    return data.toISOString().slice(0, 10);
};

async function obterOuCriar(Modelo, email, dados) {
    const existente = await Modelo.findOne({ where: { email } });

    return existente || Modelo.create({ email, senha: SENHA, ...dados });
}

async function semear() {
    await sequelize.sync();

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

    await Solicitacao.bulkCreate([
        {
            dataVisita: diaDaquiA(2),
            horario: "09:00",
            servicos: "Alimentação e limpeza da caixa",
            valor: 50,
            gatoId: mel.id
        },
        {
            dataVisita: diaDaquiA(3),
            horario: "15:00",
            servicos: "Medicação e brincadeira",
            valor: 60,
            gatoId: thor.id
        },
        {
            dataVisita: diaDaquiA(1),
            horario: "10:00",
            servicos: "Alimentação",
            valor: 45,
            gatoId: mel.id,
            status: "ACEITA",
            cuidadorId: cuidador.id
        },
        {
            dataVisita: diaDaquiA(-3),
            horario: "08:00",
            servicos: "Alimentação e água fresca",
            valor: 45,
            gatoId: thor.id,
            status: "CONCLUIDA",
            cuidadorId: cuidador.id
        }
    ]);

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
