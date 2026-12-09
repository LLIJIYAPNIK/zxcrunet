from dishka import Provider, Scope, provide, provide_all
from sqlalchemy.ext.asyncio import AsyncSession

from zxcrunet.questions.application.use_cases import (
    DeleteQuestion,
    ListPublicQuestions,
    ListSiteQuestions,
    QuestionSites,
    ReplyToQuestion,
    SetQuestionStatus,
    SubmitQuestion,
)
from zxcrunet.questions.domain.repository import QuestionRepository
from zxcrunet.questions.infrastructure.adapters import SitesQuestionAdapter
from zxcrunet.questions.infrastructure.repository import SqlQuestionRepository
from zxcrunet.sites.application.use_cases import FindOwnedSite, ResolveSite


class QuestionsProvider(Provider):
    scope = Scope.REQUEST

    @provide
    def repository(self, session: AsyncSession) -> QuestionRepository:
        return SqlQuestionRepository(session)

    @provide
    def sites(self, resolve: ResolveSite, find_owned: FindOwnedSite) -> QuestionSites:
        return SitesQuestionAdapter(resolve, find_owned)

    use_cases = provide_all(
        SubmitQuestion,
        ListPublicQuestions,
        ListSiteQuestions,
        ReplyToQuestion,
        SetQuestionStatus,
        DeleteQuestion,
    )
