"""Run from backend/: python test_user_isolation.py"""
import os
import sqlite3
import tempfile
from types import SimpleNamespace

os.environ["GEMINI_API_KEY"] = "test"

from app import database

database.DB_NAME = os.path.join(tempfile.mkdtemp(), "test.db")

# A database from before user_id existed, to cover the migration.
old = sqlite3.connect(database.DB_NAME)
old.execute(
    "CREATE TABLE messages (id INTEGER PRIMARY KEY AUTOINCREMENT, session_id TEXT NOT NULL, "
    "role TEXT NOT NULL, message TEXT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)"
)
old.execute("INSERT INTO messages (session_id, role, message) VALUES ('s1', 'user', 'old chat')")
old.commit()
old.close()

from fastapi.testclient import TestClient

from app import main

sent = []


def generate_content(model, contents, config):
    sent.append(str(contents))
    return SimpleNamespace(text="answer")


main.client = SimpleNamespace(models=SimpleNamespace(generate_content=generate_content))

one = TestClient(main.app, headers={"X-User-Id": "11111111-1111-4111-8111-111111111111"})
two = TestClient(main.app, headers={"X-User-Id": "22222222-2222-4222-8222-222222222222"})


def ask(user, message):
    response = user.post("/chat", json={"session_id": "s1", "message": message})
    assert response.status_code == 200


def titles(user):
    return [s["title"] for s in user.get("/sessions").json()["sessions"]]


def messages(user):
    return [m["message"] for m in user.get("/sessions/s1").json()["messages"]]


def test_isolation():
    database.create_table()  # running the migration again must be harmless
    assert titles(one) == [] and messages(one) == []

    ask(one, "secret")
    assert titles(two) == [] and messages(two) == []

    # Same session id on purpose: history, title and delete must stay separate.
    ask(two, "hello")
    assert "secret" not in sent[-1]
    assert titles(two) == ["hello"] and titles(one) == ["secret"]
    two.delete("/chat/s1")
    assert messages(two) == [] and messages(one) == ["secret", "answer"]

    ask(one, "again")
    assert "secret" in sent[-1]


def test_user_id_is_required():
    anonymous = TestClient(main.app)
    body = {"session_id": "s1", "message": "hi"}
    for headers in ({}, {"X-User-Id": "abc"}):
        assert anonymous.get("/sessions", headers=headers).status_code == 422
        assert anonymous.get("/sessions/s1", headers=headers).status_code == 422
        assert anonymous.delete("/chat/s1", headers=headers).status_code == 422
        assert anonymous.post("/chat", json=body, headers=headers).status_code == 422


def test_browser_may_send_the_header():
    response = one.options(
        "/sessions",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "x-user-id",
        },
    )
    assert response.status_code == 200
    assert "x-user-id" in response.headers["access-control-allow-headers"].lower()


if __name__ == "__main__":
    test_isolation()
    test_user_id_is_required()
    test_browser_may_send_the_header()
    print("ok")
