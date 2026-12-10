// Descrição OpenAPI da API, exibida em /docs. O teste docs.test.js falha se
// uma rota for criada, removida ou renomeada sem atualizar este arquivo.
const texto = { type: "string" };
const numero = { type: "number" };
const inteiro = { type: "integer" };

const objeto = (properties, required) => ({ type: "object", properties, required });
const corpo = (schema, exemplo) => ({
    required: true,
    content: { "application/json": { schema, example: exemplo } }
});

const RESPOSTAS = {
    200: "Sucesso",
    201: "Criado",
    204: "Excluído, sem conteúdo",
    400: "Dados inválidos",
    401: "Token ausente ou inválido, ou login incorreto",
    403: "Sem permissão para este recurso",
    404: "Não encontrado",
    409: "Conflito com o estado atual"
};

// op("Gatos", "Lista os gatos", [200, 401], { body, publica })
const op = (tag, summary, status, { body, publica } = {}) => ({
    tags: [tag],
    summary,
    ...(publica ? { security: [] } : {}),
    ...(body ? { requestBody: body } : {}),
    responses: Object.fromEntries(status.map((s) => [s, { description: RESPOSTAS[s] }]))
});

const comId = (operacoes) => ({
    parameters: [{ name: "id", in: "path", required: true, schema: inteiro }],
    ...operacoes
});

const login = corpo(
    objeto({ email: texto, senha: texto, tipo: { type: "string", enum: ["cliente", "cuidador"] } }, ["email", "senha", "tipo"]),
    { email: "tutor@catsitter.com", senha: "123456", tipo: "cliente" }
);

const cliente = corpo(
    objeto({ nome: texto, email: texto, senha: texto, telefone: texto }, ["nome", "email", "senha", "telefone"]),
    { nome: "Ana Lima", email: "ana@exemplo.com", senha: "123456", telefone: "88999990000" }
);

const cuidador = corpo(
    objeto({ nome: texto, email: texto, senha: texto, telefone: texto, experiencia: texto, valorVisita: numero }, ["nome", "email", "senha", "telefone", "valorVisita"]),
    { nome: "João Alves", email: "joao@exemplo.com", senha: "123456", telefone: "88999990003", experiencia: "2 anos", valorVisita: 40 }
);

const gato = corpo(
    objeto({ nome: texto, idade: inteiro, raca: texto, peso: numero, observacoes: texto }, ["nome", "idade", "raca"]),
    { nome: "Luna", idade: 2, raca: "SRD", peso: 3.5, observacoes: "Tímida" }
);

const camposVisita = { dataVisita: texto, horario: texto, duracao: inteiro, servicos: texto, observacoes: texto, valor: numero };
const exemploVisita = { dataVisita: "2027-01-15", horario: "18:00", duracao: 30, servicos: "Alimentação", observacoes: "", valor: 50 };

const novaVisita = corpo(
    objeto({ ...camposVisita, gatoId: inteiro }, ["dataVisita", "horario", "servicos", "valor", "gatoId"]),
    { ...exemploVisita, gatoId: 1 }
);

const perfil = (tag, body) => comId({
    get: op(tag, "Consulta o próprio perfil", [200, 401, 403, 404]),
    put: op(tag, "Atualiza o próprio perfil", [200, 400, 401, 403, 404], { body }),
    delete: op(tag, "Exclui a própria conta", [204, 401, 403, 404])
});

module.exports = {
    openapi: "3.0.3",
    info: {
        title: "CatSitter API",
        version: "1.0.0",
        description: "Para testar: faça POST /auth/login, copie o token, clique em Authorize e cole."
    },
    components: { securitySchemes: { token: { type: "http", scheme: "bearer", bearerFormat: "JWT" } } },
    security: [{ token: [] }],
    paths: {
        "/auth/login": { post: op("Autenticação", "Entra e recebe o token JWT", [200, 400, 401], { body: login, publica: true }) },
        "/clientes": { post: op("Tutores", "Cadastra um tutor", [201, 400], { body: cliente, publica: true }) },
        "/clientes/{id}": perfil("Tutores", cliente),
        "/cuidadores": { post: op("Cuidadores", "Cadastra um cuidador", [201, 400], { body: cuidador, publica: true }) },
        "/cuidadores/{id}": perfil("Cuidadores", cuidador),
        "/gatos": {
            get: op("Gatos", "Lista os gatos do tutor", [200, 401, 403]),
            post: op("Gatos", "Cadastra um gato", [201, 400, 401, 403], { body: gato })
        },
        "/gatos/{id}": comId({
            get: op("Gatos", "Consulta um gato", [200, 401, 403, 404]),
            put: op("Gatos", "Atualiza um gato", [200, 400, 401, 403, 404], { body: gato }),
            delete: op("Gatos", "Exclui o gato e as visitas dele", [204, 401, 403, 404])
        }),
        "/solicitacoes": {
            get: op("Visitas", "Tutor: as suas. Cuidador: pendentes e as que aceitou", [200, 401]),
            post: op("Visitas", "Tutor solicita uma visita", [201, 400, 401, 403, 404], { body: novaVisita })
        },
        "/solicitacoes/{id}": comId({
            get: op("Visitas", "Detalhes (telefone do tutor só após aceitar)", [200, 401, 403, 404]),
            put: op("Visitas", "Tutor edita uma visita pendente", [200, 400, 401, 403, 404, 409], { body: corpo(objeto(camposVisita), exemploVisita) }),
            delete: op("Visitas", "Tutor exclui uma visita pendente", [204, 401, 403, 404, 409])
        }),
        "/solicitacoes/{id}/aceitar": comId({ patch: op("Visitas", "Cuidador aceita (409 se houver conflito de horário)", [200, 401, 403, 404, 409]) }),
        "/solicitacoes/{id}/concluir": comId({ patch: op("Visitas", "Cuidador conclui uma visita aceita", [200, 401, 403, 404, 409]) }),
        "/solicitacoes/{id}/cancelar": comId({ patch: op("Visitas", "Tutor ou cuidador cancela", [200, 401, 403, 404, 409]) })
    }
};
