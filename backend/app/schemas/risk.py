from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class RiskBase(BaseModel):
    code: str = Field(min_length=1, max_length=32)
    name: str = Field(min_length=1, max_length=160)
    description: str = Field(min_length=1)
    asset: str = Field(min_length=1, max_length=160)
    threat: str = Field(min_length=1, max_length=160)
    vulnerability: str = Field(min_length=1, max_length=160)
    probability: int = Field(ge=1, le=5)
    impact: int = Field(ge=1, le=5)
    owner: str = Field(min_length=1, max_length=160)
    treatment: Literal["Mitigar", "Transferir", "Aceptar", "Evitar"]
    residual: int = Field(ge=1, le=25)


class RiskCreate(RiskBase):
    pass


class RiskUpdate(RiskBase):
    pass


class RiskRead(RiskBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
