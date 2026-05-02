# Spec - Desafio: API Bancaria Assincrona com FastAPI

## 1. Escopo Tecnico

- PRD de origem: `PRD.md`
- Objetivo tecnico: implementar API FastAPI assincrona com SQLite, JWT Bearer, testes, frontend React e Dockerfile.
- Fora de escopo tecnico: deploy real, PostgreSQL, filas, cache, painel administrativo e publicacao de PR.

## 2. Matriz de Rastreabilidade (PRD -> Spec)

1. RF-01 Cadastro e login
- Arquivo(s) alvo: `app/api/auth.py`, `app/core/security.py`, `app/models/user.py`, `app/schemas/auth.py`, `tests/test_auth.py`
- Mudanca proposta: criar registro, login JSON e geracao de JWT.
- Criterio de validacao associado: teste de registro/login e acesso sem token.

2. RF-02 Conta corrente por usuario
- Arquivo(s) alvo: `app/models/account.py`, `app/api/accounts.py`, `tests/test_bank_operations.py`
- Mudanca proposta: criar conta no registro e consultar extrato autenticado.
- Criterio de validacao associado: extrato inicial com saldo zero.

3. RF-03 Deposito
- Arquivo(s) alvo: `app/api/accounts.py`, `app/schemas/account.py`, `tests/test_bank_operations.py`
- Mudanca proposta: endpoint de deposito com validacao de valor positivo.
- Criterio de validacao associado: saldo aumenta e valor invalido retorna 422.

4. RF-04 Saque
- Arquivo(s) alvo: `app/api/accounts.py`, `app/models/transaction.py`, `tests/test_bank_operations.py`
- Mudanca proposta: endpoint de saque com validacao de saldo.
- Criterio de validacao associado: saldo reduz e saldo insuficiente retorna 400.

5. RF-05 Extrato
- Arquivo(s) alvo: `app/api/accounts.py`, `app/schemas/account.py`, `tests/test_bank_operations.py`
- Mudanca proposta: retornar saldo e transacoes ordenadas.
- Criterio de validacao associado: historico contem depositos e saques.

6. RF-06 Frontend
- Arquivo(s) alvo: `frontend/package.json`, `frontend/index.html`, `frontend/src/App.jsx`, `frontend/src/styles.css`
- Mudanca proposta: criar UI React inspirada na Wise, com cor principal `#D6F527`.
- Criterio de validacao associado: build Vite e fluxo manual.

7. RF-07 Home institucional Dbank
- Arquivo(s) alvo: `frontend/src/App.jsx`, `frontend/src/styles.css`, `readme.md`
- Mudanca proposta: transformar a Home em pagina publica de marketing/documentacao, com logo Dbank, link do repositorio e `https://dbank.flowstechai.com/docs`.
- Criterio de validacao associado: build Vite e inspecao manual.

8. RF-08 Feedbacks de autenticacao
- Arquivo(s) alvo: `frontend/src/App.jsx`, `frontend/src/styles.css`
- Mudanca proposta: exibir mensagens de carregamento, sucesso, erro, acesso liberado e proximo passo para o usuario.
- Criterio de validacao associado: fluxo manual de login/cadastro e testes existentes de auth.

9. RF-09 Historico bancario informativo
- Arquivo(s) alvo: `app/models/transaction.py`, `app/schemas/account.py`, `app/api/accounts.py`, `tests/test_bank_operations.py`, `frontend/src/App.jsx`
- Mudanca proposta: incluir saldo apos transacao no historico e exibir data/tipo/valor/saldo no frontend.
- Criterio de validacao associado: teste automatizado de extrato.

## 3. Mudancas por Arquivo

1. `requirements.txt`
- O que mudar: declarar dependencias backend/test/lint.
- Por que mudar: permitir instalacao reproduzivel.
- Risco de regressao: baixo, projeto novo.
- Mitigacao: versoes compativeis e comandos documentados.

2. `app/main.py`
- O que mudar: criar app FastAPI, CORS, lifespan de criacao de tabelas e rotas.
- Por que mudar: entrada da API e OpenAPI.
- Risco de regressao: medio se lifespan falhar.
- Mitigacao: teste de health e TestClient com contexto.

3. `app/core/*.py`
- O que mudar: configuracao por env, hash de senha e JWT.
- Por que mudar: seguranca e configuracao.
- Risco de regressao: medio por token invalido.
- Mitigacao: testes de autenticacao.

4. `app/db/session.py`
- O que mudar: engine/session async SQLite.
- Por que mudar: persistencia assincrona.
- Risco de regressao: medio por isolamento em testes.
- Mitigacao: fixture com banco temporario via env.

5. `app/models/*.py`
- O que mudar: modelos SQLAlchemy para usuarios, contas e transacoes.
- Por que mudar: representar dominio bancario.
- Risco de regressao: medio por relacionamento/saldo.
- Mitigacao: testes de deposito, saque e extrato.

6. `app/schemas/*.py`
- O que mudar: contratos Pydantic de auth e contas.
- Por que mudar: validacao e OpenAPI clara.
- Risco de regressao: baixo.
- Mitigacao: testes de payload invalido.

7. `app/api/*.py`
- O que mudar: rotas de auth, contas e health.
- Por que mudar: entregar requisitos funcionais.
- Risco de regressao: medio por regras financeiras.
- Mitigacao: TDD para regras criticas.

8. `tests/*.py`
- O que mudar: testes de auth, deposito, saque, extrato e docs.
- Por que mudar: validar TDD e criterios de aceite.
- Risco de regressao: baixo.
- Mitigacao: fixtures isoladas.

9. `frontend/*`
- O que mudar: criar app React com login, registro, operacoes e extrato.
- Por que mudar: cumprir stack frontend definida.
- Risco de regressao: medio se API URL estiver errada.
- Mitigacao: `VITE_API_URL` documentado e fallback local.

10. `Dockerfile`, `.dockerignore`, `.env.example`, `.gitignore`, `readme.md`
- O que mudar: preparar runtime, seguranca e documentacao.
- Por que mudar: deploy VPS/Docker e entrega reproduzivel.
- Risco de regressao: baixo.
- Mitigacao: comandos documentados.

## 4. Regras de Implementacao

- Simplicidade primeiro.
- Nao versionar `.env`, bancos SQLite locais, caches ou builds.
- Usar SQLite async com SQLAlchemy.
- Usar JWT Bearer em endpoints bancarios.
- Validar valores positivos com Pydantic.
- Guardar dinheiro como `Decimal` no backend.
- Manter frontend simples, responsivo, com linguagem visual inspirada na Wise e cor `#D6F527`.

## 5. Cenarios de Validacao

- Cenario 1 (sucesso): registrar usuario, autenticar, depositar, sacar e consultar extrato.
- Cenario 2 (erro/limite): rejeitar acesso sem token, valores menores/iguais a zero e saque sem saldo.
- Cenario 3 (regressao): garantir `/health` e OpenAPI disponiveis.
- Evidencias esperadas por cenario: `pytest`, `ruff check .`, build frontend quando dependencias estiverem disponiveis e instrucoes manuais.

## 6. Criterios de Pronto (Fase 2 -> Fase 3)

1. Cada requisito do PRD esta mapeado para arquivo.
2. Ha cenarios de validacao suficientes.
3. Ha plano de mitigacao para regressoes relevantes.
4. Spec esta pequena/incremental e executavel em uma entrega.
