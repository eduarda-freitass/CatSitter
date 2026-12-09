process.env.MONITOR = "true";

const request = require("supertest");
const app = require("../src/app");
const { mascarar } = require("../src/middlewares/monitor");

describe("Monitor de requisições", () => {
    test("esconde senha e token em qualquer nível", () => {
        expect(mascarar({ email: "a@b.com", senha: "123456", itens: [{ token: "abc" }] }))
            .toEqual({ email: "a@b.com", senha: "***", itens: [{ token: "***" }] });
    });

    test("abre a página no próprio computador, sem CORS", async () => {
        const res = await request(app).get("/monitor");

        expect(res.status).toBe(200);
        expect(res.headers["access-control-allow-origin"]).toBeUndefined();
    });

    test("recusa pedido com Host de outro endereço", async () => {
        const res = await request(app).get("/monitor").set("Host", "192.168.100.20:3000");

        expect(res.status).toBe(404);
    });
});
