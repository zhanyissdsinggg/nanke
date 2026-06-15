from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.errors import configure_error_handling


def test_unhandled_errors_return_stable_json_payload():
    app = FastAPI()
    configure_error_handling(app)

    @app.get("/boom")
    def boom():
        raise RuntimeError("database went away")

    client = TestClient(app, raise_server_exceptions=False)

    response = client.get("/boom")

    assert response.status_code == 500
    assert response.json() == {
        "error": {
            "code": "internal_server_error",
            "message": "Internal server error",
        }
    }
