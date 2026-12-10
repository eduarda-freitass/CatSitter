## Identificação da Equipe

Disciplina: Programação para Dispositivos Móveis
Período: 2026.2
Projeto: CatSitter
Equipe: CatSitter 5

| Nome completo | Matrícula | Turma | Turno | GitHub |
| ------------- | --------- | ----- | ----- | ------ |
| Maria Eduarda Freitas | 570351 | mobile-tarde-quint e sext | Tarde | [@eduarda-freitass](https://github.com/eduarda-freitass) |
| Maria Clara Marques | PREENCHER | mobile-tarde-quint e sext | Tarde | [@mclarazmarques](https://github.com/mclarazmarques) |
| Guilherme Cardoso | 565951 | mobile-tarde-quint e sext | Tarde | [@guilherme-luna](https://github.com/guilherme-luna) |

### Descrição do projeto

Quem tem gato e viaja por um fim de semana costuma depender de um conhecido ou de um grupo de mensagens para achar alguém que passe em casa, alimente o animal e limpe a caixa de areia. O CatSitter conecta essas pessoas (**tutores**) a **cuidadores** freelancers, num aplicativo mobile com uma API REST por trás.

Caso de uso: Maria tem dois gatos, a Mel e o Thor, e viaja na sexta. No app ela cadastra os gatos, agenda uma visita para sábado às 09:00 (alimentação e limpeza da caixa) e define o valor. A solicitação fica **pendente**. Carlos, cuidador, abre a aba de solicitações, vê a visita (com o nome da Maria e o gato), aceita e, se já tiver outra visita no mesmo dia e horário, o sistema recusa. Depois de visitar a Mel, ele marca a visita como **concluída**, e a Maria vê o resultado em Últimas visitas.

Funcionalidades:

* **Tutor:** cadastro e login, cadastro/edição/exclusão de gatos, agendamento, edição, exclusão e cancelamento de visitas, detalhes da visita (com o cuidador que aceitou), resumo das visitas e últimas visitas.
* **Cuidador:** cadastro e login, lista de solicitações disponíveis (com o nome do tutor), aceitar visita (com bloqueio de visitas que se sobrepõem ou já passaram), concluir ou cancelar visita, detalhes da visita (telefone do tutor depois de aceitar) e últimas visitas por gato atendido.
* **Ambos:** perfil com edição e exclusão de conta, sessão que continua após reiniciar o app.

### API REST

**Tecnologias:** Node.js, Express 5, Sequelize, SQLite, JWT (`jsonwebtoken`), `bcryptjs`, Jest e Supertest. Opcional: Docker.

**Execução:**

Pré-requisito: Node.js 22 (versão usada no Docker).

```bash
npm install
cp .env.example .env     # defina JWT_SECRET (obrigatório)
npm run seed             # opcional: cria dados de demonstração
npm run dev              # API em http://localhost:3000
npm test                 # testes automatizados
```

Variáveis de ambiente (`.env`):

| Variável | Obrigatória | Padrão | Uso |
| -------- | ----------- | ------ | --- |
| `JWT_SECRET` | sim | (nenhum; a API não inicia sem ela) | segredo que assina os tokens |
| `JWT_EXPIRES_IN` | não | `1d` | validade do token |
| `PORT` | não | `3000` | porta da API |
| `DB_STORAGE` | não | `./catsitter.sqlite` | arquivo do banco SQLite |

Dados de demonstração (`npm run seed`, pode rodar mais de uma vez sem duplicar):

* Tutor: `tutor@catsitter.com` / `123456`
* Cuidador: `cuidador@catsitter.com` / `123456`

**Docker:**

```bash
docker compose up -d --build    # exige JWT_SECRET no .env
docker compose logs -f
docker compose down             # mantém os dados
docker compose down -v          # apaga o banco
```

O banco fica no volume `catsitter-data`.

**Entidades:**

| Entidade | Atributos principais |
| -------- | -------------------- |
| Cliente (tutor) | `id`, `nome`, `email` (único), `senha` (hash bcrypt), `telefone` |
| Cuidador | `id`, `nome`, `email` (único), `senha` (hash), `telefone`, `experiencia`, `valorVisita` |
| Gato | `id`, `nome`, `idade`, `raca`, `peso`, `observacoes`, `clienteId` |
| Solicitação | `id`, `dataVisita` (AAAA-MM-DD), `horario` (HH:MM), `duracao` (30, 45 ou 60 min), `servicos`, `observacoes`, `valor`, `status`, `gatoId`, `cuidadorId` |

```text
Cliente 1 ─── N Gato
Gato 1 ─── N Solicitação
Cuidador 1 ─── N Solicitação
```

Status da solicitação: `PENDENTE`, `ACEITA`, `CONCLUIDA`, `CANCELADA`.

```text
Tutor cadastra gato → cria solicitação → PENDENTE
PENDENTE ── cuidador aceita ──► ACEITA ── cuidador conclui ──► CONCLUIDA
PENDENTE ou ACEITA ── tutor/cuidador cancela ──► CANCELADA
```

**Endpoints:** todos exigem o cabeçalho `Authorization: Bearer <token>`, exceto `POST /auth/login`, `POST /clientes` e `POST /cuidadores`.

| Método | Rota | Finalidade |
| ------ | ---- | ---------- |
| POST | `/auth/login` | Login de tutor (`cliente`) ou `cuidador`; devolve token |
| POST | `/clientes` | Cadastrar tutor (público) |
| GET / PUT / DELETE | `/clientes/:id` | Ver, editar, excluir o próprio perfil (`403` para outro usuário) |
| POST | `/cuidadores` | Cadastrar cuidador (público) |
| GET / PUT / DELETE | `/cuidadores/:id` | Ver, editar, excluir o próprio perfil (`403` para outro usuário) |
| GET | `/gatos`, `/gatos/:id` | Listar e buscar os gatos do tutor logado |
| POST / PUT / DELETE | `/gatos`, `/gatos/:id` | Cadastrar, editar, excluir gato do tutor logado |
| GET | `/solicitacoes` | Tutor: as suas. Cuidador: pendentes e as que ele aceitou |
| GET | `/solicitacoes/:id` | Detalhe da solicitação |
| POST | `/solicitacoes` | Tutor cria solicitação para um gato dele |
| PUT / DELETE | `/solicitacoes/:id` | Tutor edita ou exclui solicitação `PENDENTE` |
| PATCH | `/solicitacoes/:id/aceitar` | Cuidador aceita (verifica conflito de horário) |
| PATCH | `/solicitacoes/:id/concluir` | Cuidador conclui visita `ACEITA`, só depois de início + duração |
| PATCH | `/solicitacoes/:id/cancelar` | Tutor dono ou cuidador responsável cancela `PENDENTE`/`ACEITA` |

Exemplos:

```http
POST /auth/login
{ "email": "tutor@catsitter.com", "senha": "123456", "tipo": "cliente" }

200 { "mensagem": "Login realizado com sucesso.", "token": "<jwt>",
      "usuario": { "id": 1, "nome": "Maria Souza", "email": "tutor@catsitter.com", "telefone": "88999990001" } }
```

```http
POST /gatos            (Authorization: Bearer <token do tutor>)
{ "nome": "Mel", "idade": 3, "raca": "SRD", "peso": 4.2, "observacoes": "Gosta de bolinhas" }

201 { "id": 1, "nome": "Mel", "idade": 3, "raca": "SRD", "peso": 4.2,
      "observacoes": "Gosta de bolinhas", "clienteId": 1 }
```

```http
POST /solicitacoes     (Authorization: Bearer <token do tutor>)
{ "dataVisita": "2026-12-10", "horario": "09:00", "servicos": "Alimentação e limpeza da caixa",
  "valor": 50, "gatoId": 1 }

201 { "id": 1, "status": "PENDENTE", "cuidadorId": null, ... }
```

```http
PATCH /solicitacoes/1/aceitar   (Authorization: Bearer <token do cuidador>)

200 { "id": 1, "status": "ACEITA", "cuidadorId": 2,
      "Gato": { "nome": "Mel", "Cliente": { "nome": "Maria Souza", "telefone": "88999990001" } } }
409 { "erro": "Cuidador já possui uma solicitação nesse dia e horário." }
```

O cuidador vê o nome do tutor nas solicitações pendentes; o telefone só aparece depois que ele aceita a visita.

**Validações e erros** (corpo sempre `{ "erro": "mensagem" }`):

| Código | Quando |
| ------ | ------ |
| 400 | campo obrigatório ausente, e-mail inválido, valor `<= 0`, data fora de `AAAA-MM-DD`, horário fora de `HH:MM`, duração diferente de 30, 45 ou 60, data/horário que já passou, JSON mal formado |
| 401 | sem token, token inválido/expirado ou e-mail/senha incorretos |
| 403 | usuário sem permissão (perfil de outra pessoa, gato de outro tutor, ação do tipo errado) |
| 404 | recurso ou rota não encontrada |
| 409 | e-mail já cadastrado, conflito de horário do cuidador, solicitação em estado que não permite a ação |
| 500 | erro interno |

**Persistência:** SQLite em arquivo (`catsitter.sqlite`; no Docker, volume `catsitter-data`), acessado pelo Sequelize. As tabelas são criadas na inicialização. Senhas ficam como hash bcrypt e nunca aparecem nas respostas.

Regras de negócio e segurança:

* Um cuidador não pode aceitar visitas que se sobrepõem (início + duração) nem visitas que já passaram (`409`).
* Duas pessoas não aceitam a mesma solicitação ao mesmo tempo (atualização condicional no banco).
* Perfis são privados: não há listagem geral de clientes ou cuidadores.
* As rotas de edição só aceitam os campos editáveis; `id`, `status`, `cuidadorId` e `clienteId` são ignorados.
* Excluir um cuidador devolve as visitas aceitas por ele para `PENDENTE`; excluir um tutor apaga os gatos e as visitas dele.
* Erros são tratados num middleware central (`src/middlewares/tratarErros.js`).

Documentação interativa em `http://localhost:3000/docs` (Swagger UI): lista as rotas, os exemplos e os códigos de resposta, e permite executar cada requisição.

Cada requisição aparece no terminal (método, rota, status e tempo). Com `MONITOR=true` no `.env`, `http://localhost:3000/monitor` mostra ao vivo o envio e a resposta, com senha e token escondidos, apenas no próprio computador.

Testes: `npm test` roda os 59 testes automatizados (Jest + Supertest) da API; `cd mobile && npm test` roda os 47 testes do app (horário, telefone, datas passadas e liberação da conclusão) (`node:test`). Para testar na mão, `docs/requisicoes.http` tem as requisições com login e token (VS Code "REST Client" ou IntelliJ). A coleção `docs/insomnia_testes_catsitter.json` é da Etapa 1, não usa token e está desatualizada.

### Aplicação mobile

Protótipo: [Figma do CatSitter](https://www.figma.com/design/okuK2EpVV4ukLmNqmlQvFZ/Untitled?node-id=0-1&t=JP9x2mduW1BsoOli-1)

**Tecnologias:** React Native com Expo (Expo Router), TypeScript, `expo-secure-store` para a sessão.

**Telas implementadas:**

* Splash (decide o destino pela sessão salva), Login e Cadastro (tutor ou cuidador).
* Tutor: Início (resumo e próximas visitas), Gatos (listar, cadastrar, editar, excluir), Visitas (agendar, editar, excluir e cancelar), Perfil (editar, últimas visitas, sair, excluir conta).
* Cuidador: Explorar (solicitações pendentes e aceitar), Visitas (concluir e cancelar), Últimas visitas, Perfil.
* Compartilhada: Detalhes da visita (`/visita/[id]`), aberta ao tocar num cartão de visita; é onde o cuidador aceita a solicitação. Itens do Figma que dependem da API estão em `docs/figma-pendencias-api.md`.

Organização do código em `mobile/src`: `app/` (telas e rotas), `services/` (chamadas à API: `api.ts`, `authService`, `gatoService`, `solicitacaoService`, `perfilService`), `utils/` e `hooks/`.

**Execução:**

1. Suba a API (veja acima).
2. Instale e configure o app:

```bash
cd mobile
npm install
cp .env.example .env     # ajuste EXPO_PUBLIC_API_URL
npx expo start
```

| Onde roda o app | `EXPO_PUBLIC_API_URL` |
| --------------- | --------------------- |
| Navegador (web) | `http://localhost:3000` (padrão) |
| Emulador Android | `http://10.0.2.2:3000` (padrão) |
| Celular físico com Expo Go | `http://IP_DO_SEU_PC:3000` (mesma rede Wi-Fi) |

3. Abra no Expo Go (QR code) ou no emulador. Entre com os usuários do `npm run seed`.

### Organização Git

* **main:** versão estável/entregável.
* **develop:** integração das funcionalidades.
* **feature/\*:** uma branch por funcionalidade: `project-setup`, `database-models`, `controllers`, `routes`, `server`, `documentation`, `seguranca`, `mobile-setup` e `etapa2-app` (Etapa 2).

**Contribuições** (links dos commits no GitHub; os da Etapa 2 em `etapa2-app` passam a funcionar depois do push):

| Integrante | Responsabilidades e commits |
| ---------- | --------------------------- |
| Maria Eduarda Freitas | API base: [modelos](https://github.com/eduarda-freitass/CatSitter/commit/4ee5605), [controllers](https://github.com/eduarda-freitass/CatSitter/commit/5c98898), [rotas](https://github.com/eduarda-freitass/CatSitter/commit/590e4a2), [servidor](https://github.com/eduarda-freitass/CatSitter/commit/24cd08a), [documentação](https://github.com/eduarda-freitass/CatSitter/commit/7b28230), [testes automatizados](https://github.com/eduarda-freitass/CatSitter/commit/19af972). Etapa 2: [login com JWT e proteção das rotas](https://github.com/eduarda-freitass/CatSitter/commit/14589b4), [estrutura do app Expo, login, cadastro e perfil](https://github.com/eduarda-freitass/CatSitter/commit/fcc8668) |
| Maria Clara Marques | [Códigos de erro](https://github.com/eduarda-freitass/CatSitter/commit/2d9e9e3), [cancelamento de solicitações](https://github.com/eduarda-freitass/CatSitter/commit/71f1aac), [conflito de horário do cuidador](https://github.com/eduarda-freitass/CatSitter/commit/5f478b9), endpoints de cuidador e documentação das regras (commits `e32eec9`, `b8530a8`, `2cc331f`, `79d8017`). Etapa 2: telas de gatos, agendamento com calendário, detalhes e listas de visitas no desenho do Figma (`c4b5f97`) |
| Guilherme Cardoso | [Criptografia de senha](https://github.com/eduarda-freitass/CatSitter/commit/3272f72), [testes adicionais](https://github.com/eduarda-freitass/CatSitter/commit/4d4d51b). Etapa 2: revisão da API (conflito de horário, `JWT_SECRET`, perfis privados: `2ab9b39`, `b1fa632`), dados do tutor para o cuidador, validação de data/horário e `npm run seed` (`f61dc37`), limpeza do template Expo e correções do app (`19942ba`, `6392900`), editar/excluir solicitação (`90c274b`), cancelar visita pelo cuidador (`043a2ae`), tela de detalhes (`fd46411`), validação compartilhada (`32e8cf4`), aviso ao excluir conta (`b237cce`), versões do Expo SDK (`eff80ea`), roteiro da demonstração e README |

Histórico completo: `git log --format='%h %an %s'`.

---

## Documentação adicional

* `docs/proposta.md`: proposta e público-alvo da Etapa 1.
* `docs/fluxo.md`: fluxo do sistema.
* `docs/endpoints.md`: lista de endpoints.
* `docs/roteiro-demo.md`: roteiro da apresentação (15 min) e checklist antes de demonstrar.
* `docs/requisicoes.http`: requisições da API para testar à mão.
