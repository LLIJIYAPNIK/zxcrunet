from datetime import datetime
from uuid import UUID

from sqlalchemy import DateTime, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from zxcrunet.shared.infrastructure.db import Base


class QuestionThreadModel(Base):
    __tablename__ = "site_questions"
    __table_args__ = (
        Index("ix_site_questions_site_status_created", "site_id", "status", "created_at"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    site_id: Mapped[UUID] = mapped_column(ForeignKey("sites.id", ondelete="CASCADE"), index=True)
    number: Mapped[int] = mapped_column(Integer)
    author: Mapped[str] = mapped_column(String(60), server_default="")
    question: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(16), server_default="pending")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))

    replies: Mapped[list["QuestionReplyModel"]] = relationship(
        back_populates="thread",
        cascade="all, delete-orphan",
        order_by="QuestionReplyModel.created_at",
        lazy="selectin",
    )


class QuestionReplyModel(Base):
    __tablename__ = "site_question_replies"

    id: Mapped[UUID] = mapped_column(primary_key=True)
    thread_id: Mapped[UUID] = mapped_column(
        ForeignKey("site_questions.id", ondelete="CASCADE"), index=True
    )
    text: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))

    thread: Mapped[QuestionThreadModel] = relationship(back_populates="replies")
