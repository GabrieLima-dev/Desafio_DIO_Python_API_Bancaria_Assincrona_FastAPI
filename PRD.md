# PRD - Desafio: API Bancaria Assincrona com FastAPI

## 1. Contexto e Evidencias

- Problema de negocio: criar uma API bancaria didatica para registrar depositos, saques e extratos com autenticacao.
- Quem e impactado: avaliadores do desafio, desenvolvedores que executarao o projeto localmente e usuarios da interface web simples.
- Estado atual comprovado no codigo: o repositorio possui apenas `readme.md` e `.gitignore` como arquivos relevantes; nao ha backend, frontend, testes, Dockerfile ou documentacao OpenAPI customizada implementados.
- Limitacoes tecnicas observadas: o projeto precisa ser criado do zero neste repositorio, usando SQLite e mantendo segredos fora do versionamento.

## 2. Objetivo da Entrega

- Resultado esperado: API RESTful assincrona com FastAPI, SQLite, JWT Bearer, endpoints bancarios, frontend React simples, testes automatizados e Dockerfile.
- Valor esperado para usuario/negocio: permitir validar operacoes bancarias basicas com regras de saldo, autenticacao e documentacao interativa.
- Fora de escopo explicito: cartoes, PIX, multiplas moedas, conciliacao bancaria, painel administrativo, deploy real em VPS e integracao com provedor externo.

## 3. Escopo Tecnico Inicial

- Areas do sistema envolvidas: backend FastAPI, persistencia SQLite, autenticacao JWT, testes, frontend React, docs e Docker.
- Arquivos que devem ser lidos: `readme.md`, `.gitignore`, arquivos criados nesta entrega.
- Arquivos que podem ser alterados: `PRD.md`, `Spec.md`, `readme.md`, `.gitignore`, `.env.example`, `Dockerfile`, `.dockerignore`, `requirements.txt`, `app/`, `tests/`, `frontend/`.
- Dependencias/restricoes: Python 3.12, FastAPI, SQLite com driver assincrono, React + Vite, OpenAPI nativo do FastAPI, segredos via variaveis de ambiente.

## 4. Requisitos Funcionais

1. RF-01: Cadastro e login de usuario
- Regra: usuarios devem poder se registrar e obter token JWT Bearer para acessar endpoints protegidos.
- Evidencia de validacao: testes de registro, login e bloqueio sem token.

2. RF-02: Conta corrente por usuario
- Regra: cada usuario registrado deve possuir uma conta corrente com saldo inicial zero.
- Evidencia de validacao: teste de registro seguido de consulta de extrato.

3. RF-03: Deposito
- Regra: usuario autenticado pode depositar valor positivo, aumentando o saldo.
- Evidencia de validacao: teste de deposito positivo e rejeicao de valor negativo/zero.

4. RF-04: Saque
- Regra: usuario autenticado pode sacar valor positivo apenas quando houver saldo suficiente.
- Evidencia de validacao: teste de saque bem-sucedido e rejeicao de saldo insuficiente.

5. RF-05: Extrato
- Regra: usuario autenticado pode listar saldo atual e transacoes da propria conta.
- Evidencia de validacao: teste conferindo saldo e historico apos deposito/saque.

6. RF-06: Frontend
- Regra: interface React deve permitir registrar, entrar, depositar, sacar e visualizar extrato.
- Evidencia de validacao: build do frontend e validacao manual do fluxo.

7. RF-07: Home institucional Dbank
- Regra: a Home deve apresentar o Dbank como banco digital/projeto, com linguagem de marketing, logo propria, link do repositorio e link da documentacao publica.
- Evidencia de validacao: build do frontend e inspecao visual/manual da Home.

8. RF-08: Feedbacks de autenticacao e area logada
- Regra: login/cadastro devem informar sucesso, erro e acesso liberado; transacoes bancarias devem aparecer somente apos autenticacao.
- Evidencia de validacao: testes de auth e validacao manual do fluxo.

9. RF-09: Historico bancario informativo
- Regra: extrato deve mostrar tipo, valor, data e saldo apos cada transacao.
- Evidencia de validacao: teste de deposito/saque conferindo saldo apos transacao.

## 5. Requisitos Nao Funcionais

- Seguranca: JWT com chave em variavel de ambiente; `.env` e banco local ignorados pelo Git; senha armazenada com hash PBKDF2.
- Performance: operacoes simples devem responder em tempo adequado para uso local e desafio.
- Confiabilidade: regras de saldo e valores devem ser validadas no backend.
- Manutenibilidade: estrutura por modulos pequenos em `app/api`, `app/core`, `app/db`, `app/models` e `app/schemas`.

## 6. Criterios de Aceitacao (Testaveis)

1. API sobe localmente
- Como validar: `uvicorn app.main:app --reload`
- Resultado esperado: `/docs` exibe OpenAPI e `/health` retorna status OK.

2. Autenticacao protege endpoints bancarios
- Como validar: chamada sem token para `/accounts/statement`
- Resultado esperado: HTTP 401.

3. Deposito e saque respeitam regras de negocio
- Como validar: executar `pytest`
- Resultado esperado: testes de valor invalido e saldo insuficiente passam.

4. Frontend compila
- Como validar: `npm install` e `npm run build` em `frontend/`
- Resultado esperado: build Vite gerado sem erro.

5. Dockerfile existe e instala a API
- Como validar: `docker build -t desafio-api-bancaria .`
- Resultado esperado: imagem criada e app configurado para porta 8000.

## 7. Premissas, Riscos e Duvidas Abertas

- Premissas adotadas: SQLite sera usado para desenvolvimento e desafio; deploy real em VPS ficara documentado, sem publicacao nesta entrega.
- Riscos (com impacto): SQLite tem limitacoes para alta concorrencia; frontend simples nao substitui um produto bancario completo; segredos dependem de configuracao correta no ambiente.
- Duvidas que bloqueiam fase 2: nenhuma duvida bloqueante apos aprovacao do plano pelo usuario.

## 8. Definicao de Pronto para Fase 2 (PRD -> Spec)

- [x] Escopo e fora de escopo sem ambiguidade relevante.
- [x] Criterios de aceitacao verificaveis.
- [x] Restricoes tecnicas documentadas.
- [x] Riscos criticos explicitados.
