"""Use cases for anonymous visitor questions and site owner moderation."""

from dataclasses import dataclass
from typing import Protocol
from uuid import UUID

from zxcrunet.questions.domain.question import (
    QuestionNotFoundError,
    QuestionStatus,
    QuestionThread,
)
from zxcrunet.questions.domain.repository import QuestionRepository
from zxcrunet.shared.application.clock import Clock
from zxcrunet.shared.application.rate_limit import RateLimiter, enforce
from zxcrunet.shared.application.uow import UnitOfWork
from zxcrunet.shared.domain.errors import NotFoundError

#: Max anonymous questions from one IP per 10-minute window.
QUESTIONS_PER_WINDOW = 8
WINDOW_SECONDS = 600


class QuestionSites(Protocol):
    """Port to the sites context."""

    async def published_at(self, host: str) -> UUID | None: ...

    async def ensure_owned(self, user_id: UUID, site_id: UUID) -> None: ...


@dataclass(frozen=True, slots=True)
class NewQuestion:
    host: str
    author: str
    question: str
    ip: str


class SubmitQuestion:
    """Visitor sends an anonymous question to a published site."""

    def __init__(
        self,
        questions: QuestionRepository,
        sites: QuestionSites,
        uow: UnitOfWork,
        clock: Clock,
        limiter: RateLimiter,
    ) -> None:
        self.questions = questions
        self.sites = sites
        self.uow = uow
        self.clock = clock
        self.limiter = limiter

    async def __call__(self, cmd: NewQuestion) -> QuestionThread:
        host = cmd.host.strip().lower().rstrip(".").split(":")[0]
        site_id = await self.sites.published_at(host)
        if site_id is None:
            raise NotFoundError("Site not found")
        await enforce(
            self.limiter,
            f"questions:ip:{cmd.ip}:site:{site_id}",
            limit=QUESTIONS_PER_WINDOW,
            window_seconds=WINDOW_SECONDS,
        )
        number = await self.questions.next_number(site_id)
        thread = QuestionThread.ask(site_id, number, cmd.author, cmd.question, self.clock.now())
        await self.questions.add(thread)
        await self.uow.commit()
        return thread


class ListPublicQuestions:
    """Published Q&A threads visible on a public site."""

    def __init__(self, questions: QuestionRepository, sites: QuestionSites) -> None:
        self.questions = questions
        self.sites = sites

    async def __call__(self, host: str) -> list[QuestionThread]:
        clean = host.strip().lower().rstrip(".").split(":")[0]
        site_id = await self.sites.published_at(clean)
        if site_id is None:
            raise NotFoundError("Site not found")
        return await self.questions.list_for_site(
            site_id, status=QuestionStatus.PUBLISHED, limit=60
        )


@dataclass(frozen=True, slots=True)
class QuestionInbox:
    items: list[QuestionThread]
    counts: dict[QuestionStatus, int]


class ListSiteQuestions:
    """Owner inbox: all questions for a site with status counts."""

    def __init__(self, questions: QuestionRepository, sites: QuestionSites) -> None:
        self.questions = questions
        self.sites = sites

    async def __call__(
        self, user_id: UUID, site_id: UUID, status: QuestionStatus | None = None
    ) -> QuestionInbox:
        await self.sites.ensure_owned(user_id, site_id)
        items = await self.questions.list_for_site(site_id, status=status, limit=120)
        counts = await self.questions.count_by_status(site_id)
        return QuestionInbox(items=items, counts=counts)


class ReplyToQuestion:
    """Owner replies to a visitor's question (and publishes it by default)."""

    def __init__(
        self,
        questions: QuestionRepository,
        sites: QuestionSites,
        uow: UnitOfWork,
        clock: Clock,
    ) -> None:
        self.questions = questions
        self.sites = sites
        self.uow = uow
        self.clock = clock

    async def __call__(
        self,
        user_id: UUID,
        site_id: UUID,
        question_id: UUID,
        text: str,
        *,
        publish: bool = True,
    ) -> QuestionThread:
        await self.sites.ensure_owned(user_id, site_id)
        thread = await self.questions.get(question_id)
        if thread is None or thread.site_id != site_id:
            raise QuestionNotFoundError("Question not found")
        thread.add_reply(text, self.clock.now(), publish=publish)
        await self.questions.save(thread)
        await self.uow.commit()
        return thread


class SetQuestionStatus:
    """Owner publishes, hides or returns a question to pending."""

    def __init__(
        self,
        questions: QuestionRepository,
        sites: QuestionSites,
        uow: UnitOfWork,
    ) -> None:
        self.questions = questions
        self.sites = sites
        self.uow = uow

    async def __call__(
        self,
        user_id: UUID,
        site_id: UUID,
        question_id: UUID,
        status: QuestionStatus,
    ) -> QuestionThread:
        await self.sites.ensure_owned(user_id, site_id)
        thread = await self.questions.get(question_id)
        if thread is None or thread.site_id != site_id:
            raise QuestionNotFoundError("Question not found")
        thread.set_status(status)
        await self.questions.save(thread)
        await self.uow.commit()
        return thread


class DeleteQuestion:
    """Owner deletes a question thread."""

    def __init__(
        self,
        questions: QuestionRepository,
        sites: QuestionSites,
        uow: UnitOfWork,
    ) -> None:
        self.questions = questions
        self.sites = sites
        self.uow = uow

    async def __call__(self, user_id: UUID, site_id: UUID, question_id: UUID) -> None:
        await self.sites.ensure_owned(user_id, site_id)
        thread = await self.questions.get(question_id)
        if thread is None or thread.site_id != site_id:
            raise QuestionNotFoundError("Question not found")
        await self.questions.delete(thread)
        await self.uow.commit()
