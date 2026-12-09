from datetime import datetime
from http import HTTPStatus
from typing import Literal
from uuid import UUID

from dishka.integrations.fastapi import DishkaRoute, FromDishka
from fastapi import APIRouter, Query, Request
from pydantic import BaseModel, Field

from zxcrunet.identity.api.current import current_user
from zxcrunet.identity.application.use_cases import GetCurrentUser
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
    AUTHOR_MAX,
    QUESTION_MAX,
    REPLY_MAX,
    QuestionReply,
    QuestionStatus,
    QuestionThread,
)
from zxcrunet.shared.api.client import client_ip, ensure_sent_from
from zxcrunet.shared.config import Settings

public_router = APIRouter(prefix="/api/public", tags=["public"], route_class=DishkaRoute)
router = APIRouter(
    prefix="/api/sites/{site_id}/questions", tags=["questions"], route_class=DishkaRoute
)

QuestionStatusName = Literal["pending", "published", "hidden"]


class QuestionReplyOut(BaseModel):
    id: UUID
    text: str
    created_at: datetime

    @classmethod
    def of(cls, reply: QuestionReply) -> "QuestionReplyOut":
        return cls(id=reply.id, text=reply.text, created_at=reply.created_at)


class QuestionThreadOut(BaseModel):
    id: UUID
    number: int
    author: str
    question: str
    status: QuestionStatusName
    created_at: datetime
    replies: list[QuestionReplyOut]

    @classmethod
    def of(cls, thread: QuestionThread) -> "QuestionThreadOut":
        return cls(
            id=thread.id,
            number=thread.number,
            author=thread.author,
            question=thread.question,
            status=thread.status.value,
            created_at=thread.created_at,
            replies=[QuestionReplyOut.of(r) for r in thread.replies],
        )


class PublicQuestionsOut(BaseModel):
    items: list[QuestionThreadOut]


class QuestionCountsOut(BaseModel):
    pending: int
    published: int
    hidden: int


class QuestionInboxOut(BaseModel):
    items: list[QuestionThreadOut]
    counts: QuestionCountsOut


class SubmitQuestionIn(BaseModel):
    host: str = Field(max_length=253)
    author: str = Field(default="", max_length=AUTHOR_MAX)
    question: str = Field(min_length=1, max_length=QUESTION_MAX)


class QuestionSubmittedOut(BaseModel):
    id: UUID
    number: int
    status: QuestionStatusName


class ReplyIn(BaseModel):
    text: str = Field(min_length=1, max_length=REPLY_MAX)
    publish: bool = True


class StatusIn(BaseModel):
    status: QuestionStatusName


@public_router.get("/questions")
async def public_questions(
    use_case: FromDishka[ListPublicQuestions],
    host: str = Query(max_length=253),
) -> PublicQuestionsOut:
    """Published Q&A threads for a public card at `host`."""
    threads = await use_case(host)
    return PublicQuestionsOut(items=[QuestionThreadOut.of(t) for t in threads])


@public_router.post("/events/questions", status_code=HTTPStatus.CREATED)
async def submit_question(
    body: SubmitQuestionIn,
    request: Request,
    use_case: FromDishka[SubmitQuestion],
) -> QuestionSubmittedOut:
    """Anonymous visitor question sent from a published site."""
    ensure_sent_from(request, body.host)
    thread = await use_case(
        NewQuestion(
            host=body.host,
            author=body.author,
            question=body.question,
            ip=client_ip(request),
        )
    )
    return QuestionSubmittedOut(id=thread.id, number=thread.number, status=thread.status.value)


@router.get("")
async def list_site_questions(
    site_id: UUID,
    request: Request,
    use_case: FromDishka[ListSiteQuestions],
    get_current: FromDishka[GetCurrentUser],
    settings: FromDishka[Settings],
    status: QuestionStatusName | None = None,
) -> QuestionInboxOut:
    user = await current_user(request, get_current, settings)
    inbox = await use_case(user.id, site_id, QuestionStatus(status) if status else None)
    return QuestionInboxOut(
        items=[QuestionThreadOut.of(t) for t in inbox.items],
        counts=QuestionCountsOut(
            pending=inbox.counts.get(QuestionStatus.PENDING, 0),
            published=inbox.counts.get(QuestionStatus.PUBLISHED, 0),
            hidden=inbox.counts.get(QuestionStatus.HIDDEN, 0),
        ),
    )


@router.post("/{question_id}/reply")
async def reply_to_question(
    site_id: UUID,
    question_id: UUID,
    body: ReplyIn,
    request: Request,
    use_case: FromDishka[ReplyToQuestion],
    get_current: FromDishka[GetCurrentUser],
    settings: FromDishka[Settings],
) -> QuestionThreadOut:
    user = await current_user(request, get_current, settings)
    thread = await use_case(user.id, site_id, question_id, body.text, publish=body.publish)
    return QuestionThreadOut.of(thread)


@router.patch("/{question_id}")
async def update_question_status(
    site_id: UUID,
    question_id: UUID,
    body: StatusIn,
    request: Request,
    use_case: FromDishka[SetQuestionStatus],
    get_current: FromDishka[GetCurrentUser],
    settings: FromDishka[Settings],
) -> QuestionThreadOut:
    user = await current_user(request, get_current, settings)
    thread = await use_case(user.id, site_id, question_id, QuestionStatus(body.status))
    return QuestionThreadOut.of(thread)


@router.delete("/{question_id}", status_code=HTTPStatus.NO_CONTENT)
async def delete_question(
    site_id: UUID,
    question_id: UUID,
    request: Request,
    use_case: FromDishka[DeleteQuestion],
    get_current: FromDishka[GetCurrentUser],
    settings: FromDishka[Settings],
) -> None:
    user = await current_user(request, get_current, settings)
    await use_case(user.id, site_id, question_id)
