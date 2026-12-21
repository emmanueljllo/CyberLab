from fastapi import APIRouter, Header, HTTPException, status
from pydantic import BaseModel, Field

from ..config import settings
from ..services import osint_service


router = APIRouter(prefix="/api/osint", tags=["osint"])


class HoleheRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)


@router.get("/tools")
def tools():
    return osint_service.tools_status()


@router.post("/holehe")
def holehe(payload: HoleheRequest, x_cyberlab_token: str | None = Header(default=None)):
    if settings.osint_require_auth:
        if not settings.osint_auth_token:
            raise HTTPException(status_code=503, detail="OSINT authorization is not configured")
        if x_cyberlab_token != settings.osint_auth_token:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Unauthorized OSINT request")
    try:
        return osint_service.run_holehe(payload.email)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
