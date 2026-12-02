# CatSitter 

API REST do CatSitter, um sistema que conecta clientes que precisam de cuidados para seus gatos a cuidadores freelancers.

## Tecnologias

* Node.js
* Express
* Sequelize
* SQLite
* JavaScript
* Jest
* Supertest

## Como executar

Instale as dependências:

```bash
npm install
```

Crie o arquivo `.env` a partir do exemplo e defina o `JWT_SECRET` (obrigatório; sem ele a API não inicia):

```bash
cp .env.example .env
```

Execute em modo de desenvolvimento:

```bash
npm run dev
```

A API ficará disponível em:

```text
http://localhost:3000
```

Para executar os testes automatizados:

```bash
npm test
```

## Rodando com Docker

Com o Docker instalado, crie o `.env` (veja acima) e suba a API com:

```bash
docker compose up -d --build
```

A API ficará disponível em `http://localhost:3000`.

O `docker compose` lê o `JWT_SECRET` do `.env` e recusa subir se ele não existir.

O banco SQLite fica salvo no volume `catsitter-data`, então os dados são mantidos mesmo se o container for recriado.

Comandos úteis:

```bash
docker compose logs -f   # acompanhar os logs
docker compose down      # parar a API (mantém os dados)
docker compose down -v   # parar a API e apagar o banco
```

## Entidades

* **Cliente** — pessoa que solicita o serviço.
* **Cuidador** — profissional que realiza as visitas.
* **Gato** — animal cadastrado pelo cliente.
* **Solicitação** — pedido de visita para um gato.

Relacionamentos:

```text
Cliente 1 ─── N Gato
Gato 1 ─── N Solicitação
Cuidador 1 ─── N Solicitação
```

## Principais endpoints

| Método | Rota                         | Função                          |
| ------ | ---------------------------- | ------------------------------- |
| POST   | `/clientes`                  | Cadastrar cliente               |
| POST   | `/cuidadores`                | Cadastrar cuidador              |
| GET    | `/gatos`                     | Listar gatos                    |
| POST   | `/gatos`                     | Cadastrar gato                  |
| GET    | `/solicitacoes`              | Listar solicitações disponíveis |
| POST   | `/solicitacoes`              | Criar solicitação               |
| PATCH  | `/solicitacoes/:id/aceitar`  | Aceitar solicitação, verificando conflito de horário |
| PATCH  | `/solicitacoes/:id/concluir` | Concluir solicitação            |
| PATCH  | `/solicitacoes/:id/cancelar` | Cancelar solicitação            |

## Regras de negócio

### Conflito de horário do cuidador

Um cuidador não pode aceitar duas solicitações para a mesma data e horário.

Ao tentar aceitar uma solicitação que possui o mesmo cuidador, data e horário de outra solicitação que já está aceita, a API retorna `409 Conflict`.

Exemplo de resposta:

```json
{
  "erro": "Cuidador já possui uma solicitação nesse dia e horário."
}
```

## Fluxo principal

```text
Cliente cadastra gato
        ↓
Cria solicitação
        ↓
Solicitação PENDENTE
        ↓
   ┌────┴────┐
   ↓         ↓
CANCELADA  Cuidador aceita
             ↓
        Solicitação ACEITA
             ↓
        Visita realizada
             ↓
        Solicitação CONCLUIDA
```

O projeto utiliza SQLite para persistência dos dados.

## Segurança

* **Senhas criptografadas** — senhas de clientes e cuidadores são salvas como hash `bcrypt` e nunca aparecem nas respostas da API.
* **Filtro de campos** — as rotas de atualização (`PUT`) só aceitam os campos editáveis de cada entidade. Campos protegidos, como `id`, `status`, `cuidadorId` e `clienteId`, são ignorados.
* **Tratamento de erros centralizado** — o middleware `src/middlewares/tratarErros.js` recebe os erros de todas as rotas e responde sempre em JSON: email repetido retorna `409`, dados inválidos ou JSON mal formado retornam `400` e erros inesperados retornam `500`.
* **Perfis privados** — não há listagem geral de clientes nem de cuidadores, e `GET/PUT/DELETE /clientes/:id` e `/cuidadores/:id` só funcionam para o próprio dono (outros recebem `403`).
* **Exclusão de cuidador** — solicitações aceitas pelo cuidador excluído voltam para `PENDENTE`, ficando disponíveis para outros cuidadores.

## Testes

O projeto possui testes manuais e automatizados para validar o funcionamento da API.

### Testes manuais

A API pode ser testada utilizando o Insomnia.

A coleção de testes está disponível em:

`docs/insomnia_testes_catsitter.json`

Ela pode ser importada diretamente no Insomnia e contém requisições para os principais endpoints, incluindo casos de sucesso e erro.

### Testes automatizados

Os testes automatizados utilizam Jest e Supertest.

Os testes também verificam o conflito de horário dos cuidadores, garantindo que:

* Um cuidador não possa aceitar duas solicitações no mesmo dia e horário.
* Um cuidador possa aceitar solicitações em horários diferentes.

Para executar os testes:

```bash
npm test
```
