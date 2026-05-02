# Desafio: API Bancaria Assincrona com FastAPI

API RESTful assincrona para operacoes bancarias simples com FastAPI, SQLite, JWT Bearer, frontend React e documentacao OpenAPI.

## Funcionalidades

- Cadastro de usuario com conta corrente criada automaticamente.
- Login com token JWT Bearer.
- Deposito autenticado com validacao de valor positivo.
- Saque autenticado com validacao de saldo.
- Extrato autenticado com saldo atual e historico de transacoes.
- Frontend React com Home institucional/documental Dbank, paginas separadas de login/cadastro, painel de conta e footer com links sociais.
- Dockerfile para deploy em VPS com Docker/EasyPanel.

## Stack

- Python 3.12
- FastAPI
- SQLAlchemy async
- SQLite + aiosqlite
- JWT com `python-jose`
- Pytest
- Ruff
- React + Vite
- OpenAPI nativo do FastAPI

## Configuracao

Crie um `.env` local a partir do exemplo:

```bash
cp .env.example .env
```

Variaveis principais:

```text
BANK_DATABASE_URL=sqlite+aiosqlite:///./bank.db
BANK_JWT_SECRET_KEY=change-this-secret-in-production
BANK_JWT_ALGORITHM=HS256
BANK_ACCESS_TOKEN_EXPIRE_MINUTES=60
FRONTEND_ORIGIN=http://localhost:5173
BANK_FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Nunca versione `.env`, banco local, dumps ou chaves reais.

Para evitar erro de CORS em desenvolvimento, mantenha em `BANK_FRONTEND_ORIGINS`
as origens usadas pelo navegador. `localhost` e `127.0.0.1` sao origens
diferentes para o browser.

## Como Rodar A API

Instale as dependencias:

```bash
pip install -r requirements.txt
```

Execute localmente:

```bash
uvicorn app.main:app --reload
```

Abra:

- API: `http://localhost:8000`
- Swagger/OpenAPI: `http://localhost:8000/docs`
- Healthcheck: `http://localhost:8000/health`

## Como Rodar O Frontend

```bash
cd frontend
npm install
npm run dev
```

O frontend usa `VITE_API_URL` quando definida. Sem essa variavel, ele chama `http://localhost:8000`.

Fluxo visual principal:

1. Acesse a Home em `http://127.0.0.1:5173`.
2. Explore a apresentacao publica do Dbank, com explicacao do projeto, tecnologias, regras de negocio, mockups, link para o repositorio e `docs.dbank.flowstechai.com`.
3. Use a sidebar para abrir `Criar acesso` ou `Entrar`.
4. Informe `username` e senha.
5. Depois da autenticacao, a tela `Conta` mostra saldo, deposito, saque e historico com data e saldo apos cada operacao.

## Testes E Qualidade

```bash
pytest
ruff check .
```

## Endpoints Principais

### `POST /auth/register`

Payload:

```json
{
  "username": "gabriel",
  "password": "strong-pass"
}
```

### `POST /auth/login`

Payload:

```json
{
  "username": "gabriel",
  "password": "strong-pass"
}
```

### `GET /accounts/statement`

Requer header:

```text
Authorization: Bearer <token>
```

### `POST /accounts/deposit`

Payload:

```json
{
  "amount": "100.00"
}
```

### `POST /accounts/withdraw`

Payload:

```json
{
  "amount": "40.00"
}
```

## Docker

Build da API:

```bash
docker build -t desafio-api-bancaria .
```

Execucao:

```bash
docker run --env-file .env -p 8000:8000 desafio-api-bancaria
```

## VPS / EasyPanel

Baseline recomendado:

- Publicar apenas a API na porta interna `8000`.
- Configurar dominio/subdominio e SSL pelo EasyPanel.
- Definir segredos pelo painel, nunca no Git.
- Usar volume privado para persistir o SQLite se a entrega continuar usando SQLite.
- Manter firewall com portas `22`, `80` e `443`.
- Usar SSH por chave, root login desabilitado e Fail2Ban ativo.
- Configurar healthcheck em `/health`.

## Estrutura

```text
.
|-- app/
|   |-- api/
|   |-- core/
|   |-- db/
|   |-- models/
|   `-- schemas/
|-- frontend/
|-- tests/
|-- PRD.md
|-- Spec.md
|-- Dockerfile
|-- requirements.txt
`-- readme.md
```
