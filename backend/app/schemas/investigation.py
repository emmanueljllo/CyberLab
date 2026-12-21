from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class InvestigationCreate(BaseModel):
    tool: str = Field(min_length=1, max_length=64)
    target_type: str = Field(min_length=1, max_length=32)
    target: str = Field(min_length=1, max_length=512)
    status: str = Field(default="pending", max_length=32)
    summary: str | None = None


class InvestigationRead(InvestigationCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
