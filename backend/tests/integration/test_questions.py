"""Anonymous questions end-to-end against real Postgres and Redis."""

import uuid

import pytest
from httpx import AsyncClient

from tests.fakes import CapturingMailer

pytestmark = pytest.mark.integration

PASSWORD = "correct horse battery"


async def verified_user(client: AsyncClient, mailer: CapturingMailer) -> None:
    email = f"q-{uuid.uuid4().hex[:12]}@example.com"
    await client.post("/api/auth/register", json={"email": email, "password": PASSWORD})
    await client.post("/api/auth/verify-email", json={"token": mailer.last_token()})


async def test_questions_public_submit_and_owner_moderation(
    client: AsyncClient, mailer: CapturingMailer
) -> None:
    await verified_user(client, mailer)
    slug = f"ask-{uuid.uuid4().hex[:10]}"
    host = f"{slug}.localhost"

    site = (
        await client.post("/api/sites", json={"kind": "personal", "slug": slug, "title": "Мира"})
    ).json()
    site_id = site["id"]
    await client.post(f"/api/sites/{site_id}/publish")

    # Guest submits an anonymous question from the site's origin.
    submitted = await client.post(
        "/api/public/events/questions",
        json={"host": host, "author": "Ночной гость", "question": "Любимый фильм?"},
        headers={"Origin": f"http://{host}:3000"},
    )
    assert submitted.status_code == 201
    q_id = submitted.json()["id"]
    assert submitted.json()["status"] == "pending"

    # Not visible publicly before owner replies/publishes.
    pub = await client.get("/api/public/questions", params={"host": host})
    assert pub.status_code == 200
    assert pub.json()["items"] == []

    # Owner sees it in inbox and replies.
    inbox = await client.get(f"/api/sites/{site_id}/questions")
    assert inbox.status_code == 200
    assert inbox.json()["counts"]["pending"] == 1

    replied = await client.post(
        f"/api/sites/{site_id}/questions/{q_id}/reply",
        json={"text": "Бегущий по лезвию 2049", "publish": True},
    )
    assert replied.status_code == 200
    assert replied.json()["status"] == "published"
    assert len(replied.json()["replies"]) == 1

    # Now publicly visible.
    pub_after = await client.get("/api/public/questions", params={"host": host})
    assert len(pub_after.json()["items"]) == 1
    assert pub_after.json()["items"][0]["replies"][0]["text"] == "Бегущий по лезвию 2049"

    # Owner can hide and delete.
    hidden = await client.patch(f"/api/sites/{site_id}/questions/{q_id}", json={"status": "hidden"})
    assert hidden.status_code == 200
    assert hidden.json()["status"] == "hidden"

    deleted = await client.delete(f"/api/sites/{site_id}/questions/{q_id}")
    assert deleted.status_code == 204
