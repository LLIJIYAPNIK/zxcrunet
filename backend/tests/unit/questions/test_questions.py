from datetime import UTC, datetime
from uuid import UUID, uuid4

import pytest

from tests.fakes import FakeUoW, FixedClock, InMemoryQuestions, InMemoryRateLimiter
from zxcrunet.questions.application.use_cases import (
    DeleteQuestion,
    ListPublicQuestions,
    ListSiteQuestions,
    NewQuestion,
    ReplyToQuestion,
    SetQuestionStatus,
    SubmitQuestion,
)
from zxcrunet.questions.domain.question import (
    InvalidQuestionError,
    QuestionNotFoundError,
    QuestionStatus,
)
from zxcrunet.shared.domain.errors import NotFoundError, RateLimitedError
from zxcrunet.sites.domain.errors import SiteNotFoundError

NOW = datetime(2026, 12, 9, 18, 0, tzinfo=UTC)


class FakeQuestionSites:
    def __init__(self, site_id: UUID, owner_id: UUID, host: str = "mira.localhost") -> None:
        self.site_id = site_id
        self.owner_id = owner_id
        self.host = host

    async def published_at(self, host: str) -> UUID | None:
        return self.site_id if host == self.host else None

    async def ensure_owned(self, user_id: UUID, site_id: UUID) -> None:
        if user_id != self.owner_id or site_id != self.site_id:
            raise SiteNotFoundError("Site not found")


async def test_submit_reply_publish_and_delete_flow() -> None:
    site_id, owner_id = uuid4(), uuid4()
    repo = InMemoryQuestions()
    sites = FakeQuestionSites(site_id, owner_id)
    uow = FakeUoW()
    clock = FixedClock(NOW)
    limiter = InMemoryRateLimiter()

    submit = SubmitQuestion(repo, sites, uow, clock, limiter)
    list_public = ListPublicQuestions(repo, sites)
    list_inbox = ListSiteQuestions(repo, sites)
    reply = ReplyToQuestion(repo, sites, uow, clock)
    set_status = SetQuestionStatus(repo, sites, uow)
    delete = DeleteQuestion(repo, sites, uow)

    thread = await submit(
        NewQuestion(
            host="mira.localhost:3000",
            author="  Гость  ",
            question="  Что играет в наушниках?  ",
            ip="127.0.0.1",
        )
    )
    assert thread.number == 1
    assert thread.author == "Гость"
    assert thread.question == "Что играет в наушниках?"
    assert thread.status == QuestionStatus.PENDING

    # Pending questions are hidden from public visitors until published.
    assert await list_public("mira.localhost") == []

    inbox = await list_inbox(owner_id, site_id)
    assert len(inbox.items) == 1
    assert inbox.counts[QuestionStatus.PENDING] == 1

    # Replying publishes by default.
    replied = await reply(owner_id, site_id, thread.id, "The Weeknd и тёмный синт.")
    assert replied.status == QuestionStatus.PUBLISHED
    assert len(replied.replies) == 1
    assert len(await list_public("mira.localhost")) == 1

    # Owner can hide and delete.
    hidden = await set_status(owner_id, site_id, thread.id, QuestionStatus.HIDDEN)
    assert hidden.status == QuestionStatus.HIDDEN
    assert await list_public("mira.localhost") == []

    await delete(owner_id, site_id, thread.id)
    assert (await list_inbox(owner_id, site_id)).items == []


async def test_validation_and_authorization_guards() -> None:
    site_id, owner_id, stranger_id = uuid4(), uuid4(), uuid4()
    repo = InMemoryQuestions()
    sites = FakeQuestionSites(site_id, owner_id)
    uow = FakeUoW()
    clock = FixedClock(NOW)
    limiter = InMemoryRateLimiter()

    submit = SubmitQuestion(repo, sites, uow, clock, limiter)
    reply = ReplyToQuestion(repo, sites, uow, clock)

    with pytest.raises(NotFoundError):
        await submit(NewQuestion(host="unknown.localhost", author="", question="Hi?", ip="1.1.1.1"))

    with pytest.raises(InvalidQuestionError):
        await submit(NewQuestion(host="mira.localhost", author="", question="   ", ip="1.1.1.1"))

    thread = await submit(
        NewQuestion(host="mira.localhost", author="", question="Первый?", ip="1.1.1.1")
    )

    with pytest.raises(SiteNotFoundError):
        await reply(stranger_id, site_id, thread.id, "No")

    with pytest.raises(QuestionNotFoundError):
        await reply(owner_id, site_id, uuid4(), "Missing")


async def test_submit_rate_limit() -> None:
    site_id, owner_id = uuid4(), uuid4()
    repo = InMemoryQuestions()
    sites = FakeQuestionSites(site_id, owner_id)
    submit = SubmitQuestion(repo, sites, FakeUoW(), FixedClock(NOW), InMemoryRateLimiter())

    for i in range(8):
        await submit(NewQuestion(host="mira.localhost", author="", question=f"Q {i}", ip="9.9.9.9"))

    with pytest.raises(RateLimitedError):
        await submit(
            NewQuestion(host="mira.localhost", author="", question="Too many", ip="9.9.9.9")
        )
