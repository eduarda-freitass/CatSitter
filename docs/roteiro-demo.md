# Roteiro da demonstração (15 minutos)

Objetivo: mostrar o fluxo integrado **ação no app → requisição à API → persistência/consulta → atualização da interface**, e explicar a organização do projeto e a divisão de responsabilidades.

## Antes da apresentação

1. Apague o banco e recrie os dados de demonstração no dia (as datas do seed são relativas a hoje):

   ```bash
   rm -f catsitter.sqlite
   npm run seed
   ```

2. Confirme o `.env` com `JWT_SECRET` e `MONITOR=true`, suba a API com `npm run dev` e abra `http://localhost:3000/monitor` no navegador deste PC.
3. No `mobile/.env`, defina `EXPO_PUBLIC_API_URL=http://IP_DO_PC:3000` (celular e PC na mesma rede Wi-Fi) e rode `npx expo start`.
4. Abra no Expo Go e confirme que o login do tutor funciona.
5. **Plano B** se a rede da sala bloquear: emulador Android (`10.0.2.2:3000`, já é o padrão do app).
6. Deixe visíveis o terminal da API, a página `/monitor`, a documentação `http://localhost:3000/docs` e o repositório no GitHub (branches e PRs).

Contas do seed (senha `123456`): `tutor@catsitter.com` e `cuidador@catsitter.com`.
Dados: tutora Maria Souza com os gatos Mel e Thor; cuidador Carlos Lima. Visitas: duas pendentes (Mel em 2 dias às 09:00 e Thor em 3 dias às 15:00), uma aceita (Mel, amanhã às 10:00) e uma concluída (Thor, há 3 dias).

## Roteiro

| Tempo | Quem (sugestão) | O que mostrar | Ação → API → resultado |
| ----- | --------------- | ------------- | ---------------------- |
| 0:00–1:30 | Eduarda | Problema, público e arquitetura: app Expo/React Native, API Express + SQLite, JWT | Slide ou README: diagrama Cliente–Gato–Solicitação–Cuidador |
| 1:30–3:00 | Eduarda | Login como tutor e Início | `POST /auth/login` devolve token; `GET /solicitacoes` alimenta o resumo (pendentes, aceitas, concluídas) |
| 3:00–5:00 | Guilherme | Aba Gatos: cadastrar "Bento", tocar nela, editar a idade, excluir | `POST`, `PUT`, `DELETE /gatos`; a lista atualiza depois de cada operação; tentar salvar sem nome mostra a validação |
| 5:00–7:30 | Guilherme | Aba Visitas: agendar uma visita **amanhã às 10:00** para a Mel (escolher o dia no calendário), tocar no cartão para ver os detalhes, "Editar solicitação" e mudar o valor | `POST /solicitacoes` (status PENDENTE), `PUT /solicitacoes/:id`, `GET /solicitacoes/:id` |
| 7:30–8:30 | Guilherme | Sair e entrar como cuidador | Perfil → Sair; `POST /auth/login` com `tipo: cuidador` |
| 8:30–11:00 | Clara | Explorar: ver a visita nova (com o nome da Maria), tocar no cartão, tocar em "Aceitar visita" **e receber o erro de conflito** (já existe visita da Mel amanhã às 10:00); aceitar a de **hoje às 19:00** (Thor) e ver o telefone da tutora nos detalhes | `PATCH /solicitacoes/:id/aceitar` → `409 Cuidador já possui uma solicitação nesse dia e horário.`; depois `200 ACEITA` |
| 11:00–12:30 | Clara | Visitas do cuidador: concluir a da Mel de **hoje às 14:00**; mostrar na da Luna de hoje às 18:00 o aviso de quando poderá concluir; abrir a do Thor de hoje às 19:00 e cancelar pelos detalhes | `PATCH /concluir` → CONCLUIDA; `PATCH /cancelar` → CANCELADA |
| 12:30–14:00 | Guilherme | Voltar ao tutor: Início e detalhes mostram os novos status e o cuidador. **Fechar o Expo Go e reabrir**: a sessão e os dados continuam | `GET /solicitacoes` lê do SQLite; a sessão fica no SecureStore |
| 14:00–15:00 | Todos | Documentação `/docs` (um teste garante que ela acompanha as rotas). Organização: branches `main`/`develop`/`feature/*`, PRs, contribuições no README, testes (`npm test`, 59 testes) | GitHub e terminal |

## Falas de apoio

* **Validação:** campos obrigatórios, e-mail, senha mínima de 6 caracteres, telefone com DDD, valor maior que zero, data `AAAA-MM-DD` e horário `HH:MM` (no app e na API).
* **Feedback:** indicador de carregamento, mensagem de sucesso, mensagem de erro, lista vazia e falha de conexão ("Não foi possível conectar ao servidor...").
* **Segurança:** senhas com bcrypt, token JWT, perfis privados, cada tutor só enxerga os próprios gatos e visitas.
* **Divisão de responsabilidades** (detalhada no README): Eduarda, API base, JWT e estrutura do app; Clara, códigos de erro, cancelamento, conflito de horário e telas de gatos e visitas no desenho do Figma; Guilherme, criptografia de senha, revisão da API, correções do app, entrada e início, monitor de requisições, seed.

## Se algo der errado

| Problema | O que fazer |
| -------- | ----------- |
| App mostra "Não foi possível conectar ao servidor" | Conferir se a API está de pé e o IP em `EXPO_PUBLIC_API_URL`; trocar para o emulador |
| Login falha logo no início | A API sobe sem `JWT_SECRET`? Ela recusa iniciar; veja o terminal |
| Dados bagunçados depois de ensaios | Repetir o passo 1 de "Antes da apresentação" |
| Sessão expirada | O app volta sozinho para o login; entre de novo |

## Dados do seed

Rodar `npm run seed` em banco vazio **no dia da apresentação**. Os horários de hoje foram pensados para apresentar entre 15:30 e 17:30. A visita de hoje às 18:15 (Mel) mostra o conflito com a das 18:00.
