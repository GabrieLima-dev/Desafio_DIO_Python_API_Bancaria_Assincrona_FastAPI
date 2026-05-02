from __future__ import annotations

def auth_headers(client) -> dict[str, str]:
    response = client.post(
        "/auth/register",
        json={"username": "bank-user", "password": "strong-pass"},
    )
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_deposit_withdraw_and_statement(client):
    headers = auth_headers(client)

    deposit_response = client.post(
        "/accounts/deposit",
        json={"amount": "150.00"},
        headers=headers,
    )
    assert deposit_response.status_code == 200
    assert deposit_response.json()["balance"] == "150.00"

    withdraw_response = client.post(
        "/accounts/withdraw",
        json={"amount": "45.50"},
        headers=headers,
    )
    assert withdraw_response.status_code == 200
    assert withdraw_response.json()["balance"] == "104.50"

    statement_response = client.get("/accounts/statement", headers=headers)
    statement = statement_response.json()
    assert statement["balance"] == "104.50"
    assert [item["type"] for item in statement["transactions"]] == [
        "deposit",
        "withdraw",
    ]
    assert [item["balance_after"] for item in statement["transactions"]] == [
        "150.00",
        "104.50",
    ]


def test_rejects_invalid_amounts_and_insufficient_balance(client):
    headers = auth_headers(client)

    invalid_deposit = client.post(
        "/accounts/deposit",
        json={"amount": "0.00"},
        headers=headers,
    )
    assert invalid_deposit.status_code == 422

    insufficient_balance = client.post(
        "/accounts/withdraw",
        json={"amount": "10.00"},
        headers=headers,
    )
    assert insufficient_balance.status_code == 400
    assert insufficient_balance.json()["detail"] == "Insufficient balance"
