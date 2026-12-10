const request = require("supertest");
const app = require("../src/app");
const openapi = require("../src/docs/openapi");

const ROTEADORES = {
    "/auth": require("../src/routes/authRoutes"),
    "/clientes": require("../src/routes/clienteRoutes"),
    "/cuidadores": require("../src/routes/cuidadorRoutes"),
    "/gatos": require("../src/routes/gatoRoutes"),
    "/solicitacoes": require("../src/routes/solicitacaoRoutes")
};

// "get /gatos/{id}" para cada rota registrada no Express.
const rotasDoExpress = Object.entries(ROTEADORES).flatMap(([base, roteador]) =>
    roteador.stack
        .filter((camada) => camada.route)
        .flatMap(({ route }) => {
            const caminho = (base + route.path).replace(/\/$/, "").replace(/:(\w+)/g, "{$1}");

            return Object.keys(route.methods).map((metodo) => `${metodo} ${caminho}`);
        })
);

const rotasDocumentadas = Object.entries(openapi.paths).flatMap(([caminho, item]) =>
    Object.keys(item)
        .filter((chave) => chave !== "parameters")
        .map((metodo) => `${metodo} ${caminho}`)
);

describe("Documentação da API", () => {
    test("cobre exatamente as rotas existentes", () => {
        expect(rotasDocumentadas.sort()).toEqual(rotasDoExpress.sort());
    });

    test("abre a página /docs", async () => {
        const res = await request(app).get("/docs/");

        expect(res.status).toBe(200);
        expect(res.text).toContain("swagger-ui");
    });
});
