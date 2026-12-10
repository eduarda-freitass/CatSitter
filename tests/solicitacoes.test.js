process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../src/app");
const { Solicitacao } = require("../src/models");
const sequelize = require("../src/database/database");
const { authHeader } = require("./helpers/auth");

require("../src/models");

let contador = 0;

async function criarClienteEGato() {
    contador += 1;

    const resposta = await request(app)
        .post("/clientes")
        .send({
            nome: "Maria",
            email: `maria${contador}@email.com`,
            senha: "123456",
            telefone: "88999999999"
        });

    const cliente = resposta.body;

    const gatoResposta = await request(app)
        .post("/gatos")
        .set("Authorization", authHeader(cliente.id, "cliente"))
        .send({
            nome: "Mel",
            idade: 3,
            raca: "SRD",
            peso: 4.2,
            observacoes: "Gosta de brincar"
        });

    return { cliente, gato: gatoResposta.body };
}

async function criarCuidador() {
    contador += 1;

    const resposta = await request(app)
        .post("/cuidadores")
        .send({
            nome: "Carlos",
            email: `carlos${contador}@email.com`,
            senha: "123456",
            telefone: "88977777777",
            experiencia: "Experiência com gatos",
            valorVisita: 50
        });

    return resposta.body;
}

function criarSolicitacao(cliente, gato, extras = {}) {
    return request(app)
        .post("/solicitacoes")
        .set("Authorization", authHeader(cliente.id, "cliente"))
        .send({
            dataVisita: "2099-10-10",
            horario: "14:00",
            servicos: "Alimentação e limpeza da caixa",
            observacoes: "Visita normal",
            valor: 50,
            gatoId: gato.id,
            ...extras
        });
}

function aceitar(solicitacaoId, cuidador) {
    return request(app)
        .patch(`/solicitacoes/${solicitacaoId}/aceitar`)
        .set("Authorization", authHeader(cuidador.id, "cuidador"));
}

function concluir(solicitacaoId, cuidador) {
    return request(app)
        .patch(`/solicitacoes/${solicitacaoId}/concluir`)
        .set("Authorization", authHeader(cuidador.id, "cuidador"));
}

function cancelar(solicitacaoId, cliente) {
    return request(app)
        .patch(`/solicitacoes/${solicitacaoId}/cancelar`)
        .set("Authorization", authHeader(cliente.id, "cliente"));
}

beforeEach(async () => {
    await sequelize.sync({ force: true });
});

afterAll(async () => {
    await sequelize.close();
});

describe("Solicitações", () => {

    test("deve criar uma solicitação com sucesso", async () => {
        const { cliente, gato } = await criarClienteEGato();

        const resposta = await criarSolicitacao(cliente, gato);

        expect(resposta.status).toBe(201);
        expect(resposta.body.gatoId).toBe(gato.id);
        expect(resposta.body.status).toBe("PENDENTE");
    });


    test("deve rejeitar criação sem token", async () => {
        const resposta = await request(app)
            .post("/solicitacoes")
            .send({});

        expect(resposta.status).toBe(401);
    });


    test("não deve criar solicitação para gato de outro tutor", async () => {
        const { gato } = await criarClienteEGato();
        const { cliente: outro } = await criarClienteEGato();

        const resposta = await criarSolicitacao(outro, gato);

        expect(resposta.status).toBe(403);
    });


    test("deve aceitar uma solicitação pendente", async () => {
        const { cliente, gato } = await criarClienteEGato();
        const cuidador = await criarCuidador();

        const solicitacao = await criarSolicitacao(cliente, gato);
        expect(solicitacao.status).toBe(201);

        const resposta = await aceitar(solicitacao.body.id, cuidador);

        expect(resposta.status).toBe(200);
        expect(resposta.body.status).toBe("ACEITA");
        expect(resposta.body.cuidadorId).toBe(cuidador.id);
    });


    test("tutor não deve conseguir aceitar solicitação", async () => {
        const { cliente, gato } = await criarClienteEGato();

        const solicitacao = await criarSolicitacao(cliente, gato);

        const resposta = await request(app)
            .patch(`/solicitacoes/${solicitacao.body.id}/aceitar`)
            .set("Authorization", authHeader(cliente.id, "cliente"));

        expect(resposta.status).toBe(403);
    });


    test("não deve permitir aceitar uma solicitação que já foi aceita", async () => {
        const { cliente, gato } = await criarClienteEGato();
        const cuidador1 = await criarCuidador();
        const cuidador2 = await criarCuidador();

        const solicitacao = await criarSolicitacao(cliente, gato);
        expect(solicitacao.status).toBe(201);

        const primeira = await aceitar(solicitacao.body.id, cuidador1);
        expect(primeira.status).toBe(200);

        const segunda = await aceitar(solicitacao.body.id, cuidador2);

        expect(segunda.status).toBe(409);
        expect(segunda.body.erro)
            .toBe("Essa solicitação já foi aceita ou não está disponível.");
    });


    test("deve concluir uma solicitação aceita", async () => {
        const { cliente, gato } = await criarClienteEGato();
        const cuidador = await criarCuidador();

        const solicitacao = await criarSolicitacao(cliente, gato);
        await aceitar(solicitacao.body.id, cuidador);

        await Solicitacao.update({ dataVisita: "2020-01-01" }, { where: { id: solicitacao.body.id } });

        const resposta = await concluir(solicitacao.body.id, cuidador);

        expect(resposta.status).toBe(200);
        expect(resposta.body.status).toBe("CONCLUIDA");
    });


    test("outro cuidador não deve concluir a solicitação", async () => {
        const { cliente, gato } = await criarClienteEGato();
        const dono = await criarCuidador();
        const outro = await criarCuidador();

        const solicitacao = await criarSolicitacao(cliente, gato);
        await aceitar(solicitacao.body.id, dono);

        const resposta = await concluir(solicitacao.body.id, outro);

        expect(resposta.status).toBe(403);
    });


        test("cuidador que não aceitou a solicitação não deve concluí-la", async () => {
        const { cliente, gato } = await criarClienteEGato();
        const cuidador = await criarCuidador();

        const solicitacao = await criarSolicitacao(cliente, gato);

        const resposta = await concluir(solicitacao.body.id, cuidador);

        expect(resposta.status).toBe(403);
        expect(resposta.body.erro)
            .toBe("Você não pode concluir uma solicitação de outro cuidador.");
    });


    test("não deve concluir uma solicitação que já foi concluída", async () => {
        const { cliente, gato } = await criarClienteEGato();
        const cuidador = await criarCuidador();

        const solicitacao = await criarSolicitacao(cliente, gato);
        await aceitar(solicitacao.body.id, cuidador);

        await Solicitacao.update({ dataVisita: "2020-01-01" }, { where: { id: solicitacao.body.id } });
        const primeira = await concluir(solicitacao.body.id, cuidador);
        expect(primeira.status).toBe(200);

        const segunda = await concluir(solicitacao.body.id, cuidador);

        expect(segunda.status).toBe(409);
        expect(segunda.body.erro)
            .toBe("A solicitação precisa estar aceita para ser concluída.");
    });


    test("deve cancelar uma solicitação pendente", async () => {
        const { cliente, gato } = await criarClienteEGato();

        const solicitacao = await criarSolicitacao(cliente, gato);

        const resposta = await cancelar(solicitacao.body.id, cliente);

        expect(resposta.status).toBe(200);
        expect(resposta.body.status).toBe("CANCELADA");
    });


    test("não deve permitir cancelar uma solicitação concluída", async () => {
        const { cliente, gato } = await criarClienteEGato();
        const cuidador = await criarCuidador();

        const solicitacao = await criarSolicitacao(cliente, gato);
        await aceitar(solicitacao.body.id, cuidador);
        await Solicitacao.update({ dataVisita: "2020-01-01" }, { where: { id: solicitacao.body.id } });
        await concluir(solicitacao.body.id, cuidador);

        const resposta = await cancelar(solicitacao.body.id, cliente);

        expect(resposta.status).toBe(409);
        expect(resposta.body.erro)
            .toBe("Essa solicitação não pode ser cancelada.");
    });


    test("não deve permitir que um cuidador aceite duas solicitações no mesmo dia e horário", async () => {
        const { cliente, gato } = await criarClienteEGato();
        const cuidador = await criarCuidador();

        const solicitacao1 = await criarSolicitacao(cliente, gato);
        const primeira = await aceitar(solicitacao1.body.id, cuidador);
        expect(primeira.status).toBe(200);

        const solicitacao2 = await criarSolicitacao(cliente, gato, {
            servicos: "Limpeza da caixa"
        });

        const segunda = await aceitar(solicitacao2.body.id, cuidador);

        expect(segunda.status).toBe(409);
        expect(segunda.body.erro)
            .toBe("Cuidador já possui uma solicitação nesse dia e horário.");
    });


    test("deve permitir que um cuidador aceite solicitações em horários diferentes", async () => {
        const { cliente, gato } = await criarClienteEGato();
        const cuidador = await criarCuidador();

        const solicitacao1 = await criarSolicitacao(cliente, gato);
        const primeira = await aceitar(solicitacao1.body.id, cuidador);
        expect(primeira.status).toBe(200);

        const solicitacao2 = await criarSolicitacao(cliente, gato, {
            horario: "16:00",
            servicos: "Limpeza da caixa"
        });

        const segunda = await aceitar(solicitacao2.body.id, cuidador);

        expect(segunda.status).toBe(200);
        expect(segunda.body.status).toBe("ACEITA");
        expect(segunda.body.cuidadorId).toBe(cuidador.id);
    });


    test("não deve permitir alterar uma solicitação cancelada", async () => {
        const { cliente, gato } = await criarClienteEGato();

        const solicitacao = await criarSolicitacao(cliente, gato);
        await cancelar(solicitacao.body.id, cliente);

        const resposta = await request(app)
            .put(`/solicitacoes/${solicitacao.body.id}`)
            .set("Authorization", authHeader(cliente.id, "cliente"))
            .send({ valor: 80 });

        expect(resposta.status).toBe(409);
        expect(resposta.body.erro)
            .toBe("Somente solicitações pendentes podem ser alteradas.");
    });

});


describe("Duração da visita", () => {

    // aceita no futuro e depois move a visita no tempo, direto no banco
    async function visitaAceita(quando = {}) {
        const { cliente, gato } = await criarClienteEGato();
        const cuidador = await criarCuidador();
        const solicitacao = await criarSolicitacao(cliente, gato);
        await aceitar(solicitacao.body.id, cuidador);
        await Solicitacao.update(quando, { where: { id: solicitacao.body.id } });

        return { solicitacao: solicitacao.body, cuidador };
    }

    // hora local "AAAA-MM-DD" e "HH:MM" de agora + minutos
    function daquiA(minutos) {
        const [dataVisita, hora] = new Date(Date.now() + minutos * 60000)
            .toLocaleString("sv-SE")
            .split(" ");

        return { dataVisita, horario: hora.slice(0, 5) };
    }

    test("sem informar, a visita dura 30 minutos", async () => {
        const { solicitacao } = await visitaAceita();

        expect(solicitacao.duracao).toBe(30);
    });

    test("recusa duração diferente de 30, 45 ou 60", async () => {
        const { cliente, gato } = await criarClienteEGato();

        const resposta = await criarSolicitacao(cliente, gato, { duracao: 20 });

        expect(resposta.status).toBe(400);
    });

    test("não conclui antes da data marcada", async () => {
        const { solicitacao, cuidador } = await visitaAceita({ dataVisita: "2099-01-01" });

        const resposta = await concluir(solicitacao.id, cuidador);

        expect(resposta.status).toBe(409);
        expect(resposta.body.erro).toContain("depois de terminar");
    });

    test("não conclui com a visita ainda em andamento", async () => {
        const { solicitacao, cuidador } = await visitaAceita({ ...daquiA(-20), duracao: 60 });

        expect((await concluir(solicitacao.id, cuidador)).status).toBe(409);
    });

    test("conclui depois de início + duração", async () => {
        const { solicitacao, cuidador } = await visitaAceita({ ...daquiA(-70), duracao: 60 });

        expect((await concluir(solicitacao.id, cuidador)).status).toBe(200);
    });
});


describe("Datas passadas e sobreposição", () => {

    async function preparar() {
        const { cliente, gato } = await criarClienteEGato();
        const cuidador = await criarCuidador();

        return { cliente, gato, cuidador };
    }

    test("não agenda em horário que já passou", async () => {
        const { cliente, gato } = await preparar();

        const resposta = await criarSolicitacao(cliente, gato, { dataVisita: "2020-01-01" });

        expect(resposta.status).toBe(400);
    });

    test("não edita para um horário que já passou", async () => {
        const { cliente, gato } = await preparar();
        const { body } = await criarSolicitacao(cliente, gato);

        const resposta = await request(app)
            .put(`/solicitacoes/${body.id}`)
            .set("Authorization", authHeader(cliente.id, "cliente"))
            .send({ dataVisita: "2020-01-01" });

        expect(resposta.status).toBe(400);
    });

    test("cuidador não aceita visita pendente que já passou", async () => {
        const { cliente, gato, cuidador } = await preparar();
        const { body } = await criarSolicitacao(cliente, gato);
        await Solicitacao.update({ dataVisita: "2020-01-01" }, { where: { id: body.id } });

        const resposta = await aceitar(body.id, cuidador);

        expect(resposta.status).toBe(409);
        expect(resposta.body.erro).toBe("O horário desta visita já passou.");
    });

    test.each([
        ["10:15", 409],
        ["09:45", 409],
        ["11:00", 200],
        ["09:30", 200]
    ])("com uma visita 10:00-11:00 aceita, outra às %s responde %i", async (horario, esperado) => {
        const { cliente, gato, cuidador } = await preparar();
        const primeira = await criarSolicitacao(cliente, gato, { horario: "10:00", duracao: 60 });
        await aceitar(primeira.body.id, cuidador);
        const segunda = await criarSolicitacao(cliente, gato, { horario, duracao: 30 });

        expect((await aceitar(segunda.body.id, cuidador)).status).toBe(esperado);
    });
});
