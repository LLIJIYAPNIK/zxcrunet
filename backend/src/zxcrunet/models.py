"""Imports every SQLAlchemy model so Base.metadata knows all tables (Alembic, tests)."""

from zxcrunet.analytics.infrastructure import models as analytics_models
from zxcrunet.catalog.infrastructure import models as catalog_models
from zxcrunet.domains.infrastructure import models as domains_models
from zxcrunet.identity.infrastructure import models as identity_models
from zxcrunet.media.infrastructure import adapters as media_models
from zxcrunet.moderation.infrastructure import models as moderation_models
from zxcrunet.plans.infrastructure import models as plans_models
from zxcrunet.questions.infrastructure import models as questions_models
from zxcrunet.sites.infrastructure import models as sites_models

__all__ = [
    "analytics_models",
    "catalog_models",
    "domains_models",
    "identity_models",
    "media_models",
    "moderation_models",
    "plans_models",
    "questions_models",
    "sites_models",
]
