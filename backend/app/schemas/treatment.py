from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class TreatmentBase(BaseModel):
    risk_id: int = Field(gt=0)
    action: str = Field(min_length=1)
    control: str | None = Field(default=None, max_length=160)
    owner: str = Field(min_length=1, max_length=160)
    start_date: date | None = None
    due_date: date | None = None
    status: str = Field(min_length=1, max_length=32)
    evidence: str | None = None
    expected_result: str | None = None


class TreatmentCreate(TreatmentBase):
    pass


class TreatmentUpdate(TreatmentBase):
    pass


class TreatmentRead(TreatmentBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
