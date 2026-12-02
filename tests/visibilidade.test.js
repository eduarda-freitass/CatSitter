process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../src/app");
const sequelize = require("../src/database/database");
const { authHeader } = require("./helpers/auth");

require("../src/models");

let contador = 0;

async function criarCliente() {
    contador += 1;

    const resposta = await request(app)
        .post("/clientes")
        .send({
            nome: "Maria",
            email: `maria${contador}@email.com`,
            senha: "123456",
            telefone: "88999999999"
        });

    return resposta.body;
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
            valorVisita: 50
        });

    return resposta.body;
}

async function criarSolicitacao(cliente, extras = {}) {
    const gato = await request(app)
        .post("/gatos")
        .set("Authorization", authHeader(cliente.id, "cliente"))
        .send({ nome: "Mel", idade: 3, raca: "SRD" });

    const resposta = await request(app)
        .post("/solicitacoes")
        .set("Authorization", authHeader(cliente.id, "cliente"))
        .send({
            dataVisita: "2026-10-10",
            horario: "14:00",
            servicos: "Alimentação",
            valor: 50,
            gatoId: gato.body.id,
            ...extras
        });

    return resposta;
}

const como = (usuario, tipo) => authHeader(usuario.id, tipo);

beforeEach(async () => {
    await sequelize.sync({ force: true });
});

afterAll(async () => {
    await sequelize.close();
});

describe("Dados do tutor para o cuidador", () => {

    test("a lista de pendentes mostra o nome do tutor, sem telefone", async () => {
        const cliente = await criarCliente();
        const cuidador = await criarCuidador();
        await criarSolicitacao(cliente);

        const resposta = await request(app)
            .get("/solicitacoes")
            .set("Authorization", como(cuidador, "cuidador"));

        const tutor = resposta.body[0].Gato.Cliente;

        expect(resposta.status).toBe(200);
        expect(tutor.nome).toBe("Maria");
        expect(tutor.telefone).toBeUndefined();
        expect(tutor.senha).toBeUndefined();
    });

    test("o detalhe de uma pendente esconde o telefone; depois de aceitar, mostra", async () => {
        const cliente = await criarCliente();
        const cuidador = await criarCuidador();
        const solicitacao = await criarSolicitacao(cliente);
        const id = solicitacao.body.id;

        const antes = await request(app)
            .get(`/solicitacoes/${id}`)
            .set("Authorization", como(cuidador, "cuidador"));

        expect(antes.body.Gato.Cliente.nome).toBe("Maria");
        expect(antes.body.Gato.Cliente.telefone).toBeUndefined();

        const aceita = await request(app)
            .patch(`/solicitacoes/${id}/aceitar`)
            .set("Authorization", como(cuidador, "cuidador"));

        expect(aceita.body.Gato.Cliente.telefone).toBe("88999999999");

        const depois = await request(app)
            .get(`/solicitacoes/${id}`)
            .set("Authorization", como(cuidador, "cuidador"));

        expect(depois.body.Gato.Cliente.telefone).toBe("88999999999");
    });

    test("o tutor vê o cuidador que aceitou, sem o e-mail dele", async () => {
        const cliente = await criarCliente();
        const cuidador = await criarCuidador();
        const solicitacao = await criarSolicitacao(cliente);

        await request(app)
            .patch(`/solicitacoes/${solicitacao.body.id}/aceitar`)
            .set("Authorization", como(cuidador, "cuidador"));

        const resposta = await request(app)
            .get(`/solicitacoes/${solicitacao.body.id}`)
            .set("Authorization", como(cliente, "cliente"));

        expect(resposta.body.Cuidador.nome).toBe("Carlos");
        expect(resposta.body.Cuidador.telefone).toBe("88977777777");
        expect(resposta.body.Cuidador.email).toBeUndefined();
    });

});

describe("Validação de data, horário e valor da visita", () => {

    test("deve rejeitar data fora do formato ou inexistente (400)", async () => {
        const cliente = await criarCliente();

        const formato = await criarSolicitacao(cliente, { dataVisita: "10/10/2026" });
        const inexistente = await criarSolicitacao(cliente, { dataVisita: "2026-13-45" });

        expect(formato.status).toBe(400);
        expect(formato.body.erro).toBe("A data deve estar no formato AAAA-MM-DD.");
        expect(inexistente.status).toBe(400);
    });

    test("deve rejeitar horário inválido na criação e na edição (400)", async () => {
        const cliente = await criarCliente();

        const invalido = await criarSolicitacao(cliente, { horario: "25:99" });

        expect(invalido.status).toBe(400);
        expect(invalido.body.erro).toBe("O horário deve estar no formato HH:MM.");

        const valida = await criarSolicitacao(cliente);

        const edicao = await request(app)
            .put(`/solicitacoes/${valida.body.id}`)
            .set("Authorization", como(cliente, "cliente"))
            .send({ horario: "tarde" });

        expect(edicao.status).toBe(400);
    });

    test("deve rejeitar valorVisita zero ao editar o cuidador (400)", async () => {
        const cuidador = await criarCuidador();

        const resposta = await request(app)
            .put(`/cuidadores/${cuidador.id}`)
            .set("Authorization", como(cuidador, "cuidador"))
            .send({ valorVisita: 0 });

        expect(resposta.status).toBe(400);
        expect(resposta.body.erro)
            .toBe("O valor da visita deve ser maior que zero.");
    });

});
