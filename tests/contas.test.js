process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../src/app");
const sequelize = require("../src/database/database");
const { Solicitacao, Gato } = require("../src/models");
const { authHeader } = require("./helpers/auth");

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

async function criarGatoESolicitacao(cliente) {
    const gato = await request(app)
        .post("/gatos")
        .set("Authorization", authHeader(cliente.id, "cliente"))
        .send({ nome: "Mel", idade: 3, raca: "SRD" });

    const solicitacao = await request(app)
        .post("/solicitacoes")
        .set("Authorization", authHeader(cliente.id, "cliente"))
        .send({
            dataVisita: "2099-10-10",
            horario: "14:00",
            servicos: "Alimentação",
            valor: 50,
            gatoId: gato.body.id
        });

    return solicitacao.body;
}

const comoCuidador = (cuidador) => authHeader(cuidador.id, "cuidador");
const comoCliente = (cliente) => authHeader(cliente.id, "cliente");

beforeEach(async () => {
    await sequelize.sync({ force: true });
});

afterAll(async () => {
    await sequelize.close();
});

describe("Exclusão de conta", () => {

    test("cuidador com visita concluída consegue excluir a conta e o histórico fica", async () => {
        const cliente = await criarCliente();
        const cuidador = await criarCuidador();
        const solicitacao = await criarGatoESolicitacao(cliente);

        await request(app)
            .patch(`/solicitacoes/${solicitacao.id}/aceitar`)
            .set("Authorization", comoCuidador(cuidador));
        await Solicitacao.update({ dataVisita: "2020-01-01" }, { where: { id: solicitacao.id } });
        await request(app)
            .patch(`/solicitacoes/${solicitacao.id}/concluir`)
            .set("Authorization", comoCuidador(cuidador));

        const resposta = await request(app)
            .delete(`/cuidadores/${cuidador.id}`)
            .set("Authorization", comoCuidador(cuidador));

        expect(resposta.status).toBe(204);

        const historico = await Solicitacao.findByPk(solicitacao.id);

        expect(historico.status).toBe("CONCLUIDA");
        expect(historico.cuidadorId).toBeNull();
    });

    test("cuidador com visita cancelada consegue excluir a conta", async () => {
        const cliente = await criarCliente();
        const cuidador = await criarCuidador();
        const solicitacao = await criarGatoESolicitacao(cliente);

        await request(app)
            .patch(`/solicitacoes/${solicitacao.id}/aceitar`)
            .set("Authorization", comoCuidador(cuidador));
        await request(app)
            .patch(`/solicitacoes/${solicitacao.id}/cancelar`)
            .set("Authorization", comoCuidador(cuidador));

        const resposta = await request(app)
            .delete(`/cuidadores/${cuidador.id}`)
            .set("Authorization", comoCuidador(cuidador));

        expect(resposta.status).toBe(204);
    });

    test("tutor com gatos e solicitações consegue excluir a conta", async () => {
        const cliente = await criarCliente();
        const solicitacao = await criarGatoESolicitacao(cliente);

        const resposta = await request(app)
            .delete(`/clientes/${cliente.id}`)
            .set("Authorization", comoCliente(cliente));

        expect(resposta.status).toBe(204);
        expect(await Gato.count()).toBe(0);
        expect(await Solicitacao.findByPk(solicitacao.id)).toBeNull();
    });

});

describe("Privacidade dos perfis", () => {

    test("não deve existir listagem geral de clientes nem de cuidadores", async () => {
        const cliente = await criarCliente();

        const clientes = await request(app)
            .get("/clientes")
            .set("Authorization", comoCliente(cliente));
        const cuidadores = await request(app)
            .get("/cuidadores")
            .set("Authorization", comoCliente(cliente));

        expect(clientes.status).toBe(404);
        expect(cuidadores.status).toBe(404);
    });

    test("não deve permitir ver o perfil de outro usuário (403)", async () => {
        const cliente = await criarCliente();
        const outro = await criarCliente();
        const cuidador = await criarCuidador();

        const outroCliente = await request(app)
            .get(`/clientes/${outro.id}`)
            .set("Authorization", comoCliente(cliente));
        const comoOutroTipo = await request(app)
            .get(`/cuidadores/${cuidador.id}`)
            .set("Authorization", comoCliente(cliente));

        expect(outroCliente.status).toBe(403);
        expect(comoOutroTipo.status).toBe(403);
    });

    test("o dono vê o próprio perfil sem a senha (200)", async () => {
        const cliente = await criarCliente();

        const resposta = await request(app)
            .get(`/clientes/${cliente.id}`)
            .set("Authorization", comoCliente(cliente));

        expect(resposta.status).toBe(200);
        expect(resposta.body.email).toBe(cliente.email);
        expect(resposta.body.senha).toBeUndefined();
    });

});
