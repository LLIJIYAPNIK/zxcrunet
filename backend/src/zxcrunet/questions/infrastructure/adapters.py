from uuid import UUID

from zxcrunet.sites.application.use_cases import FindOwnedSite, ResolveSite


class SitesQuestionAdapter:
    def __init__(self, resolve: ResolveSite, find_owned: FindOwnedSite) -> None:
        self._resolve = resolve
        self._find_owned = find_owned

    async def published_at(self, host: str) -> UUID | None:
        resolved = await self._resolve(host)
        if resolved is None or resolved.status != "published":
            return None
        return UUID(resolved.site_id)

    async def ensure_owned(self, user_id: UUID, site_id: UUID) -> None:
        await self._find_owned(user_id, site_id)
