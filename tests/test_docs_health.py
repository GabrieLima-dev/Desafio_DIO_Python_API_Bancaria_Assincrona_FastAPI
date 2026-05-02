def test_health_and_openapi(client):
    health_response = client.get("/health")
    assert health_response.status_code == 200
    assert health_response.json() == {"status": "ok"}

    openapi_response = client.get("/openapi.json")
    assert openapi_response.status_code == 200
    assert "/accounts/deposit" in openapi_response.json()["paths"]


def test_cors_allows_local_vite_origin(client):
    response = client.options(
        "/auth/register",
        headers={
            "Origin": "http://127.0.0.1:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://127.0.0.1:5173"
