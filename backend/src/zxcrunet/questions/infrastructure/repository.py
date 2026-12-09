from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from zxcrunet.questions.domain.question import QuestionReply, QuestionStatus, QuestionThread
from zxcrunet.questions.infrastructure.models import QuestionReplyModel, QuestionThreadModel


def _to_domain(row: QuestionThreadModel) -> QuestionThread:
    return QuestionThread(
        id=row.id,
        site_id=row.site_id,
        number=row.number,
        author=row.author,
        question=row.question,
        status=QuestionStatus(row.status),
        created_at=row.created_at,
        replies=[
            QuestionReply(
                id=r.id,
                thread_id=r.thread_id,
                text=r.text,
                created_at=r.created_at,
            )
            for r in row.replies
        ],
    )


def _apply(row: QuestionThreadModel, thread: QuestionThread) -> None:
    row.site_id = thread.site_id
    row.number = thread.number
    row.author = thread.author
    row.question = thread.question
    row.status = thread.status.value
    row.created_at = thread.created_at

    existing = {r.id: r for r in row.replies}
    wanted: list[QuestionReplyModel] = []
    for reply in thread.replies:
        model = existing.get(reply.id) or QuestionReplyModel(id=reply.id, thread_id=thread.id)
        model.text = reply.text
        model.created_at = reply.created_at
        wanted.append(model)
    row.replies = wanted


class SqlQuestionRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def next_number(self, site_id: UUID) -> int:
        current = await self._session.scalar(
            select(func.max(QuestionThreadModel.number)).where(
                QuestionThreadModel.site_id == site_id
            )
        )
        return int(current or 0) + 1

    async def add(self, thread: QuestionThread) -> None:
        row = QuestionThreadModel(id=thread.id)
        _apply(row, thread)
        self._session.add(row)
        await self._session.flush()

    async def get(self, thread_id: UUID) -> QuestionThread | None:
        row = await self._session.get(QuestionThreadModel, thread_id)
        return _to_domain(row) if row else None

    async def save(self, thread: QuestionThread) -> None:
        row = await self._session.get(QuestionThreadModel, thread.id)
        if row is None:
            msg = f"Question {thread.id} does not exist"
            raise LookupError(msg)
        _apply(row, thread)
        await self._session.flush()

    async def delete(self, thread: QuestionThread) -> None:
        row = await self._session.get(QuestionThreadModel, thread.id)
        if row is not None:
            await self._session.delete(row)
            await self._session.flush()

    async def list_for_site(
        self,
        site_id: UUID,
        *,
        status: QuestionStatus | None = None,
        limit: int = 100,
    ) -> list[QuestionThread]:
        stmt = select(QuestionThreadModel).where(QuestionThreadModel.site_id == site_id)
        if status is not None:
            stmt = stmt.where(QuestionThreadModel.status == status.value)
        rows = await self._session.scalars(
            stmt.order_by(
                QuestionThreadModel.created_at.desc(),
                QuestionThreadModel.number.desc(),
            ).limit(limit)
        )
        return [_to_domain(r) for r in rows]

    async def count_by_status(self, site_id: UUID) -> dict[QuestionStatus, int]:
        rows = await self._session.execute(
            select(QuestionThreadModel.status, func.count())
            .where(QuestionThreadModel.site_id == site_id)
            .group_by(QuestionThreadModel.status)
        )
        return {QuestionStatus(row[0]): int(row[1]) for row in rows}
