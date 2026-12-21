from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import Base, engine
from .models import Investigation, Risk, Treatment
from .routers import health, osint, risks, treatments


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CyberLab API",
    description="API inicial para riesgos, tratamientos e integraciones OSINT controladas.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Accept", "Authorization", "Content-Type", "X-CyberLab-Token"],
)

app.include_router(health.router)
app.include_router(risks.router)
app.include_router(treatments.router)
app.include_router(osint.router)
