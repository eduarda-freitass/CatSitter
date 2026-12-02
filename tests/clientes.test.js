process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "segredo-de-teste";

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const sequelize = require("../src/database/database");
require("../src/models");

const gerarToken = (id, tipo) =>
    jwt.sign({ id, tipo }, process.env.JWT_SECRET, { expiresIn: "1h" });

const criarCliente = async (dados = {}) => {
    const resposta = await request(app)
        .post("/clientes")
        .send({
            nome: "Maria",
            email: "maria@email.com",
            senha: "123456",
            telefone: "88999999999",
            ...dados
        });

    return resposta.body;
};

beforeEach(async () => {
    await sequelize.sync({ force: true });
});

afterAll(async () => {
    await sequelize.close();
});

describe("Clientes", () => {

    test("deve cadastrar um cliente com sucesso", async () => {

        const resposta = await request(app)
            .post("/clientes")
            .send({
                nome: "Maria",
                email: "maria@email.com",
                senha: "123456",
                telefone: "88999999999"
            });

        expect(resposta.status).toBe(201);
        expect(resposta.body.nome).toBe("Maria");
        expect(resposta.body.email).toBe("maria@email.com");
        expect(resposta.body.senha).toBeUndefined();
    });


    test("deve rejeitar cadastro de cliente sem dados obrigatórios", async () => {

        const resposta = await request(app)
            .post("/clientes")
            .send({
                nome: "Maria"
            });

        expect(resposta.status).toBe(400);
    });

});

describe("Clientes - segurança", () => {

    test("deve rejeitar edição sem token (401)", async () => {
        const cliente = await criarCliente();

        const resposta = await request(app)
            .put(`/clientes/${cliente.id}`)
            .send({ telefone: "88911111111" });

        expect(resposta.status).toBe(401);
    });


    test("deve rejeitar edição com token de outro cliente (403)", async () => {
        const dono = await criarCliente();
        const outro = await criarCliente({ email: "outro@email.com" });

        const resposta = await request(app)
            .put(`/clientes/${dono.id}`)
            .set("Authorization", `Bearer ${gerarToken(outro.id, "cliente")}`)
            .send({ telefone: "88911111111" });

        expect(resposta.status).toBe(403);
    });


    test("deve rejeitar token de cuidador editando cliente (403)", async () => {
        const cliente = await criarCliente();

        const resposta = await request(app)
            .put(`/clientes/${cliente.id}`)
            .set("Authorization", `Bearer ${gerarToken(cliente.id, "cuidador")}`)
            .send({ telefone: "88911111111" });

        expect(resposta.status).toBe(403);
    });


    test("deve permitir que o dono edite o próprio perfil (200)", async () => {
        const cliente = await criarCliente();

        const resposta = await request(app)
            .put(`/clientes/${cliente.id}`)
            .set("Authorization", `Bearer ${gerarToken(cliente.id, "cliente")}`)
            .send({ telefone: "88911111111" });

        expect(resposta.status).toBe(200);
        expect(resposta.body.telefone).toBe("88911111111");
        expect(resposta.body.senha).toBeUndefined();
    });


    test("deve permitir que o dono exclua a própria conta (204)", async () => {
        const cliente = await criarCliente();

        const resposta = await request(app)
            .delete(`/clientes/${cliente.id}`)
            .set("Authorization", `Bearer ${gerarToken(cliente.id, "cliente")}`);

        expect(resposta.status).toBe(204);
    });

});