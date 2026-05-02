def test_register_login_and_protected_route(client):
    register_response = client.post(
        "/auth/register",
        json={"username": "gabriel", "password": "strong-pass"},
    )
    assert register_response.status_code == 201
    token = register_response.json()["access_token"]

    login_response = client.post(
        "/auth/login",
        json={"username": "gabriel", "password": "strong-pass"},
    )
    assert login_response.status_code == 200
    assert login_response.json()["token_type"] == "bearer"

    unauthorized_response = client.get("/accounts/statement")
    assert unauthorized_response.status_code == 401
    assert unauthorized_response.json()["detail"] == "Credenciais de autenticação inválidas."

    authorized_response = client.get(
        "/accounts/statement",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert authorized_response.status_code == 200
    assert authorized_response.json()["balance"] == "0.00"


def test_duplicate_username_is_rejected(client):
    payload = {"username": "maria", "password": "strong-pass"}

    assert client.post("/auth/register", json=payload).status_code == 201
    duplicate_response = client.post("/auth/register", json=payload)

    assert duplicate_response.status_code == 409
    assert duplicate_response.json()["detail"] == "Username já cadastrado."


def test_invalid_login_message_is_translated(client):
    response = client.post(
        "/auth/login",
        json={"username": "nao-existe", "password": "senha-errada"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Username ou senha inválidos."
