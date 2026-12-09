# Itens do Figma que dependem de mudança na API

Ficaram fora do app porque a API não guarda esses dados. Implementar depois.

| Item no Figma | Telas | O que falta na API |
|---|---|---|
| Foto do usuário e do gato | quase todas, cadastro, novo gato | campo de foto e upload de arquivo |
| "Esqueci minha senha" | login | rota de recuperação de senha e envio de e-mail |
| Endereço/local da visita | início, visitas, agendar, visitas aceitas | campo `local` em Solicitacao |
| Região de atendimento | cadastro do cuidador, listas | campo `regiao` em Cuidador |
| Sexo e vacinas do gato | novo gato, perfil do gato, detalhes | campos em Gato |
| Faixa de horário e duração (18:00-20:00, 2 horas) | listas, agendar, detalhes | horário final ou duração em Solicitacao |
| Preço por hora e total; cuidador define valor ao aceitar | detalhes da solicitação | hoje o `valor` é definido pelo tutor na solicitação |
| Avaliações, nº de visitas, "tutora verificada" | detalhes | entidade de avaliação e verificação |
| "Falar com Bia" | detalhes da visita | mensagens (hoje o app só mostra o telefone) |
| Linha do tempo com a data de cada etapa | detalhes da visita | datas de aceite e conclusão em Solicitacao |
