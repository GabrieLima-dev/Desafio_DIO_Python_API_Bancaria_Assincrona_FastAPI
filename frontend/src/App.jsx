import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const DEFAULT_API_URL = import.meta.env.DEV ? "http://localhost:8000" : "";
const API_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/$/, "");
const REPOSITORY_URL =
  "https://github.com/GabrieLima-dev/Desafio_DIO_Python_API_Bancaria_Assincrona_FastAPI";
const DOCS_URL = "https://docs.dbank.flowstechai.com";

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value || 0));
}

function formatDate(value) {
  if (!value) return "";
  const normalizedValue = /Z$|[+-]\d{2}:\d{2}$/.test(value) ? value : `${value}Z`;
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(normalizedValue));
}

function App() {
  const [page, setPage] = useState("home");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [amount, setAmount] = useState("");
  const [token, setToken] = useState("");
  const [statement, setStatement] = useState(null);
  const [notice, setNotice] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const transactions = useMemo(() => statement?.transactions || [], [statement]);
  const isAuthenticated = Boolean(token);

  async function request(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || "Nao foi possivel concluir a operacao.");
    }
    return data;
  }

  async function loadStatement(nextToken = token) {
    const data = await request("/accounts/statement", {
      headers: nextToken ? { Authorization: `Bearer ${nextToken}` } : {},
    });
    setStatement(data);
  }

  async function submitAuth(event, type) {
    event.preventDefault();
    setIsLoading(true);
    setNotice({ type: "info", text: "Validando suas credenciais..." });
    try {
      const data = await request(`/auth/${type}`, {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      setToken(data.access_token);
      await loadStatement(data.access_token);
      setPage("account");
      setNotice({
        type: "success",
        text:
          type === "register"
            ? "Conta criada. Acesso liberado para sua area bancaria."
            : "Login aprovado. Sua conta digital esta pronta para uso.",
      });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setIsLoading(false);
    }
  }

  async function submitOperation(type) {
    setIsLoading(true);
    setNotice({ type: "info", text: "Processando operacao..." });
    try {
      const data = await request(`/accounts/${type}`, {
        method: "POST",
        body: JSON.stringify({ amount }),
      });
      setStatement(data);
      setAmount("");
      setNotice({
        type: "success",
        text: type === "deposit" ? "Deposito registrado no extrato." : "Saque aprovado.",
      });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setIsLoading(false);
    }
  }

  function logout() {
    setToken("");
    setStatement(null);
    setAmount("");
    setPassword("");
    setNotice(null);
    setPage("home");
  }

  return (
    <main className="app-frame">
      <Sidebar
        currentPage={page}
        isAuthenticated={isAuthenticated}
        onNavigate={setPage}
        onLogout={logout}
      />

      <section className="screen">
        {page === "home" && <Home onNavigate={setPage} />}
        {page === "login" && (
          <AuthPage
            title="Entre no DBANK"
            intro="Acesse sua area bancaria com username e senha. Depois do login, voce visualiza saldo, operacoes e historico."
            submitLabel="Entrar"
            alternateText="Ainda nao tem uma conta?"
            alternateAction="Criar acesso"
            onAlternate={() => setPage("register")}
            onSubmit={(event) => submitAuth(event, "login")}
            username={username}
            password={password}
            setUsername={setUsername}
            setPassword={setPassword}
            isLoading={isLoading}
            notice={notice}
          />
        )}
        {page === "register" && (
          <AuthPage
            title="Crie seu acesso"
            intro="Cadastre um username e uma senha para abrir sua conta de teste no DBANK."
            submitLabel="Criar acesso"
            alternateText="Ja tem acesso?"
            alternateAction="Entrar"
            onAlternate={() => setPage("login")}
            onSubmit={(event) => submitAuth(event, "register")}
            username={username}
            password={password}
            setUsername={setUsername}
            setPassword={setPassword}
            isLoading={isLoading}
            notice={notice}
          />
        )}
        {page === "account" && (
          <AccountPage
            amount={amount}
            isAuthenticated={isAuthenticated}
            isLoading={isLoading}
            notice={notice}
            onNavigate={setPage}
            onOperation={submitOperation}
            setAmount={setAmount}
            statement={statement}
            transactions={transactions}
            username={username}
          />
        )}
      </section>
    </main>
  );
}

function Logo() {
  return (
    <span className="logo" aria-label="d bank">
      <span className="logo-mark">D</span>
      <span className="logo-text">DBANK</span>
    </span>
  );
}

function Sidebar({ currentPage, isAuthenticated, onLogout, onNavigate }) {
  const links = [
    { id: "home", label: "Home" },
    { id: "login", label: "Entrar" },
    { id: "register", label: "Criar acesso" },
    { id: "account", label: "Conta", disabled: !isAuthenticated },
  ];

  return (
    <aside className="sidebar" aria-label="Navegacao principal">
      <button className="brand" onClick={() => onNavigate("home")} type="button">
        <Logo />
      </button>

      <nav>
        {links.map((link) => (
          <button
            className={currentPage === link.id ? "nav-link active" : "nav-link"}
            disabled={link.disabled}
            key={link.id}
            onClick={() => onNavigate(link.id)}
            type="button"
          >
            {link.label}
          </button>
        ))}
      </nav>

      {isAuthenticated ? (
        <button className="outline-button" onClick={onLogout} type="button">
          Sair
        </button>
      ) : (
        <button className="accent-button" onClick={() => onNavigate("register")} type="button">
          Abrir conta
        </button>
      )}
    </aside>
  );
}

function Home({ onNavigate }) {
  return (
    <div className="home-screen">
      <section className="marketing-hero">
        <div className="hero-content">
          <Logo />
          <h1>DBANK mostra como uma API bancária vira uma experiência digital.</h1>
          <div className="hero-actions">
            <button className="accent-button" onClick={() => onNavigate("register")} type="button">
              Testar o DBANK
            </button>
            <a className="ghost-link" href={DOCS_URL} rel="noreferrer" target="_blank">
              Ver documentação API
            </a>
          </div>
        </div>
        <div className="hero-mockup" aria-label="Prévia ilustrativa da experiência DBANK">
          <div className="mock-label">Prévia ilustrativa da área logada</div>
          <div className="mock-device">
            <div className="mock-browser">
              <span />
              <span />
              <span />
            </div>
            <div className="mock-balance">
              <small>Saldo atual</small>
              <strong>R$ 660,00</strong>
            </div>
            <div className="mock-row">
              <span>Depósito recebido</span>
              <b>R$ 100,00</b>
            </div>
            <div className="mock-row">
              <span>Saque aprovado</span>
              <b>R$ 110,00</b>
            </div>
          </div>
        </div>
      </section>

      <section className="marketing-band">
        <p>
          O DBANK nasceu para transformar um desafio backend em um produto que
          qualquer pessoa consegue entender: criar acesso, entrar, movimentar uma
          conta e visualizar evidências da regra de negócio.
        </p>
      </section>

      <section className="story-section">
        <div>
          <p className="eyebrow">Por que existe</p>
          <h2>Um projeto didático com cara de banco digital.</h2>
        </div>
        <p>
          A proposta é demonstrar uma API bancária assíncrona com autenticação,
          validações financeiras e documentação aberta. Em vez de mostrar apenas
          endpoints, o DBANK organiza o projeto como uma jornada de produto:
          apresentação pública, acesso seguro e área bancária privada.
        </p>
      </section>

      <section className="content-grid">
        <article>
          <span>01</span>
          <h2>Criar acesso</h2>
          <p>O usuário cadastra um username e senha. A API cria uma conta corrente com saldo inicial zero.</p>
        </article>
        <article>
          <span>02</span>
          <h2>Entrar com segurança</h2>
          <p>O login retorna um token JWT. Sem esse token, a área bancária permanece bloqueada.</p>
        </article>
        <article>
          <span>03</span>
          <h2>Movimentar a conta</h2>
          <p>Depósitos aumentam o saldo. Saques só são aprovados quando há saldo suficiente.</p>
        </article>
      </section>

      <section className="tech-section">
        <div>
          <p className="eyebrow">Tecnologias usadas</p>
          <h2>Escolhas simples para uma entrega robusta.</h2>
        </div>
        <ul className="tech-list">
          <li>
            <strong>FastAPI</strong>
            <span>Entrega endpoints rápidos, validação automática e OpenAPI nativo.</span>
          </li>
          <li>
            <strong>SQLite async</strong>
            <span>Facilita rodar o desafio localmente sem depender de infraestrutura externa.</span>
          </li>
          <li>
            <strong>JWT Bearer</strong>
            <span>Protege saldo, operações e histórico atrás de autenticação.</span>
          </li>
          <li>
            <strong>React + Vite</strong>
            <span>Cria a interface pública e a área bancária com feedback rápido ao usuário.</span>
          </li>
          <li>
            <strong>Pytest + Ruff</strong>
            <span>Garante regras críticas e qualidade básica antes de evoluir o projeto.</span>
          </li>
        </ul>
      </section>

      <section className="rules-section">
        <div>
          <p className="eyebrow">Regra de negócio</p>
          <h2>O que o DBANK garante em cada operação.</h2>
        </div>
        <div className="rules-grid">
          <article>
            <h3>Depósito</h3>
            <p>Aceita apenas valores positivos e registra a movimentação no histórico.</p>
          </article>
          <article>
            <h3>Saque</h3>
            <p>Bloqueia valores inválidos e impede retirada quando o saldo é insuficiente.</p>
          </article>
          <article>
            <h3>Histórico</h3>
            <p>Mostra tipo, valor, horário local e saldo da conta após a movimentação.</p>
          </article>
          <article>
            <h3>Acesso</h3>
            <p>Sem login aprovado, nenhuma rota bancária pode ser consumida pelo usuário.</p>
          </article>
        </div>
      </section>

      <section className="mockup-section">
        <div className="mockup-copy">
          <p className="eyebrow">Como funciona o site</p>
          <h2>Da Home pública até a conta privada.</h2>
          <p>
            A Home explica o projeto. As páginas de acesso validam o usuário. A
            tela Conta concentra as operações e transforma respostas da API em
            informações claras para quem está usando.
          </p>
        </div>
        <div className="flow-mockups">
          <div className="small-screen">
            <strong>Entrar</strong>
            <span>Username</span>
            <span>Senha</span>
            <b>Acesso liberado</b>
          </div>
          <div className="small-screen dark">
            <strong>Conta</strong>
            <span>Saldo atual</span>
            <b>R$ 660,00</b>
            <span>Histórico atualizado</span>
          </div>
        </div>
      </section>

      <section className="docs-section">
        <div>
          <p className="eyebrow">Explore o projeto</p>
          <h2>Documentação, código-fonte e área de teste em um só fluxo.</h2>
          <p>
            Use a documentação para conhecer os endpoints, baixe o repositório para
            estudar a implementação e entre na área bancária para validar as regras
            em funcionamento.
          </p>
        </div>
        <div className="link-stack">
          <a href={DOCS_URL} rel="noreferrer" target="_blank">
            docs.dbank.flowstechai.com
          </a>
          <a href={REPOSITORY_URL} rel="noreferrer" target="_blank">
            Repositório no GitHub
          </a>
          <button onClick={() => onNavigate("login")} type="button">
            Entrar na área bancária
          </button>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-top">
          <Logo />
          <div className="social-links" aria-label="Redes sociais">
            <a href="https://www.instagram.com/cocada.dev/" rel="noreferrer" target="_blank">
              Instagram
            </a>
            <a href="https://www.linkedin.com/in/gabriellima-dev/" rel="noreferrer" target="_blank">
              LinkedIn
            </a>
          </div>
        </div>
        <div className="footer-links">
          <a href={REPOSITORY_URL} rel="noreferrer" target="_blank">
            Código-fonte
          </a>
          <a href={DOCS_URL} rel="noreferrer" target="_blank">
            Documentação da API
          </a>
          <button onClick={() => onNavigate("register")} type="button">
            Criar acesso
          </button>
        </div>
        <p>
          DBANK é um projeto educacional de banco digital criado para demonstrar
          arquitetura backend, autenticação, regras financeiras e experiência
          frontend em uma entrega integrada.
        </p>
      </footer>
    </div>
  );
}

function AuthPage({
  alternateAction,
  alternateText,
  intro,
  isLoading,
  notice,
  onAlternate,
  onSubmit,
  password,
  setPassword,
  setUsername,
  submitLabel,
  title,
  username,
}) {
  return (
    <div className="auth-screen">
      <section className="auth-copy">
        <Logo />
        <p className="eyebrow">Acesso seguro</p>
        <h1>{title}</h1>
        <p>{intro}</p>
      </section>

      <section className="auth-card" aria-label={title}>
        <form onSubmit={onSubmit}>
          <label>
            Username
            <input
              autoComplete="username"
              minLength={3}
              onChange={(event) => setUsername(event.target.value)}
              required
              value={username}
            />
          </label>
          <label>
            Senha
            <input
              autoComplete="current-password"
              minLength={6}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          <button className="accent-button" disabled={isLoading} type="submit">
            {isLoading ? "Aguarde..." : submitLabel}
          </button>
        </form>

        {notice && <Notice notice={notice} />}

        <p className="auth-switch">
          {alternateText}
          <button onClick={onAlternate} type="button">
            {alternateAction}
          </button>
        </p>
      </section>
    </div>
  );
}

function AccountPage({
  amount,
  isAuthenticated,
  isLoading,
  notice,
  onNavigate,
  onOperation,
  setAmount,
  statement,
  transactions,
  username,
}) {
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="auth-required">
        <Logo />
        <h1>Entre para acessar sua area bancaria.</h1>
        <button className="accent-button" onClick={() => onNavigate("login")} type="button">
          Entrar
        </button>
      </div>
    );
  }

  return (
    <div className="account-screen">
      <header className="account-header">
        <div>
          <p className="eyebrow">Area bancaria</p>
          <h1>Ola, {username}</h1>
          <p>Seu acesso esta ativo. Registre operacoes e acompanhe o historico.</p>
        </div>
        <div className="balance-card">
          <span>Saldo atual</span>
          <strong>{formatCurrency(statement?.balance)}</strong>
        </div>
      </header>

      {notice && <Notice notice={notice} />}

      <section className="bank-workspace">
        <div className="operation-card">
          <h2>Nova operacao</h2>
          <label>
            Valor
            <input
              inputMode="decimal"
              onChange={(event) => setAmount(event.target.value)}
              placeholder="100.00"
              value={amount}
            />
          </label>
          <div className="operation-actions">
            <button disabled={isLoading} onClick={() => onOperation("deposit")} type="button">
              Depositar
            </button>
            <button disabled={isLoading} onClick={() => onOperation("withdraw")} type="button">
              Sacar
            </button>
          </div>
        </div>

        <div className={isHistoryExpanded ? "statement-card expanded" : "statement-card"}>
          <div className="statement-header">
            <h2>Historico</h2>
            {transactions.length > 4 && (
              <button
                aria-label={isHistoryExpanded ? "Recolher historico" : "Expandir historico"}
                className="history-toggle"
                onClick={() => setIsHistoryExpanded((current) => !current)}
                type="button"
              >
                <span>{isHistoryExpanded ? "Recolher" : "Ver mais"}</span>
                <b>{isHistoryExpanded ? "⌃" : "⌄"}</b>
              </button>
            )}
          </div>
          {transactions.length === 0 ? (
            <p className="empty">Nenhuma transacao registrada.</p>
          ) : (
            <ul className="history-list">
              {transactions.map((transaction) => (
                <li key={transaction.id}>
                  <div>
                    <span>{transaction.type === "deposit" ? "Deposito" : "Saque"}</span>
                    <small>{formatDate(transaction.created_at)}</small>
                  </div>
                  <div className="transaction-values">
                    <strong>{formatCurrency(transaction.amount)}</strong>
                    <small>Saldo anterior: {formatCurrency(transaction.balance_after)}</small>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function Notice({ notice }) {
  return <p className={`notice ${notice.type}`}>{notice.text}</p>;
}

createRoot(document.getElementById("root")).render(<App />);
