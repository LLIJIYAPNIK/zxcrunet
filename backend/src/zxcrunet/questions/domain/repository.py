from typing import Protocol
from uuid import UUID

from zxcrunet.questions.domain.question import QuestionStatus, QuestionThread


class QuestionRepository(Protocol):
    async def next_number(self, site_id: UUID) -> int: ...

    async def add(self, thread: QuestionThread) -> None: ...

    async def get(self, thread_id: UUID) -> QuestionThread | None: ...

    async def save(self, thread: QuestionThread) -> None: ...

    async def delete(self, thread: QuestionThread) -> None: ...

    async def list_for_site(
        self,
        site_id: UUID,
        *,
        status: QuestionStatus | None = None,
        limit: int = 100,
    ) -> list[QuestionThread]: ...

    async def count_by_status(self, site_id: UUID) -> dict[QuestionStatus, int]: ...
