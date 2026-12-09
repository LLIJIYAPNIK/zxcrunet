"""Anonymous visitor questions & owner replies for published sites."""

from dataclasses import dataclass, field
from datetime import datetime
from enum import StrEnum
from uuid import UUID

from zxcrunet.shared.domain.errors import InvalidInputError, NotFoundError
from zxcrunet.shared.domain.ids import uuid7

AUTHOR_MAX = 60
QUESTION_MAX = 800
REPLY_MAX = 1200


class QuestionNotFoundError(NotFoundError):
    code = "question_not_found"


class InvalidQuestionError(InvalidInputError):
    code = "invalid_question"


class QuestionStatus(StrEnum):
    PENDING = "pending"
    PUBLISHED = "published"
    HIDDEN = "hidden"


@dataclass(frozen=True, slots=True)
class QuestionReply:
    thread_id: UUID
    text: str
    created_at: datetime
    id: UUID = field(default_factory=uuid7)


@dataclass(slots=True)
class QuestionThread:
    site_id: UUID
    number: int
    author: str
    question: str
    created_at: datetime
    status: QuestionStatus = QuestionStatus.PENDING
    id: UUID = field(default_factory=uuid7)
    replies: list[QuestionReply] = field(default_factory=list)

    @classmethod
    def ask(
        cls,
        site_id: UUID,
        number: int,
        author: str,
        question: str,
        now: datetime,
    ) -> "QuestionThread":
        clean_question = question.strip()
        if not clean_question:
            raise InvalidQuestionError("Question text is required")
        if len(clean_question) > QUESTION_MAX:
            raise InvalidQuestionError("Question text is too long", {"max": QUESTION_MAX})
        clean_author = " ".join(author.split())[:AUTHOR_MAX]
        return cls(
            site_id=site_id,
            number=number,
            author=clean_author,
            question=clean_question,
            created_at=now,
            status=QuestionStatus.PENDING,
        )

    def add_reply(self, text: str, now: datetime, *, publish: bool = True) -> QuestionReply:
        clean = text.strip()
        if not clean:
            raise InvalidQuestionError("Reply text is required")
        if len(clean) > REPLY_MAX:
            raise InvalidQuestionError("Reply text is too long", {"max": REPLY_MAX})
        reply = QuestionReply(thread_id=self.id, text=clean, created_at=now)
        self.replies.append(reply)
        if publish:
            self.status = QuestionStatus.PUBLISHED
        return reply

    def set_status(self, status: QuestionStatus) -> None:
        self.status = status
