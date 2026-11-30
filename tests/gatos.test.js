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

beforeEach(async () => {
    await sequelize.sync({ force: true });
});

afterAll(async () => {
    await sequelize.close();
});

describe("Gatos", () => {

    test("deve cadastrar um gato com sucesso", async () => {
        const cliente = await criarCliente();

        const resposta = await request(app)
            .post("/gatos")
            .set("Authorization", authHeader(cliente.id, "cliente"))
            .send({
                nome: "Mel",
                idade: 3,
                raca: "SRD",
                peso: 4.2,
                observacoes: "Gosta de brincar"
            });

        expect(resposta.status).toBe(201);
        expect(resposta.body.nome).toBe("Mel");
        expect(resposta.body.raca).toBe("SRD");
        expect(resposta.body.clienteId).toBe(cliente.id);
    });


    test("deve rejeitar cadastro de gato sem token", async () => {
        const resposta = await request(app)
            .post("/gatos")
            .send({ nome: "Mel", idade: 3, raca: "SRD" });

        expect(resposta.status).toBe(401);
    });


    test("deve rejeitar cadastro de gato por cuidador", async () => {
        const resposta = await request(app)
            .post("/gatos")
            .set("Authorization", authHeader(1, "cuidador"))
            .send({ nome: "Mel", idade: 3, raca: "SRD" });

        expect(resposta.status).toBe(403);
        expect(resposta.body.erro).toBe("Apenas tutores podem acessar os gatos.");
    });


    test("não deve permitir idade negativa", async () => {
        const cliente = await criarCliente();

        const resposta = await request(app)
            .post("/gatos")
            .set("Authorization", authHeader(cliente.id, "cliente"))
            .send({
                nome: "Nina",
                idade: -1,
                raca: "Persa",
                peso: 3.5
            });

        expect(resposta.status).toBe(400);
        expect(resposta.body.erro).toBe("A idade não pode ser negativa.");
    });


    test("tutor só deve listar os próprios gatos", async () => {
        const dono = await criarCliente();
        const outro = await criarCliente();

        await request(app)
            .post("/gatos")
            .set("Authorization", authHeader(dono.id, "cliente"))
            .send({ nome: "Mel", idade: 3, raca: "SRD" });

        const resposta = await request(app)
            .get("/gatos")
            .set("Authorization", authHeader(outro.id, "cliente"));

        expect(resposta.status).toBe(200);
        expect(resposta.body).toHaveLength(0);
    });

});