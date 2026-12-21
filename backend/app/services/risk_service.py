from sqlalchemy.orm import Session

from ..models.risk import Risk
from ..schemas.risk import RiskCreate, RiskUpdate


def list_risks(db: Session) -> list[Risk]:
    return db.query(Risk).order_by(Risk.id).all()


def get_risk(db: Session, risk_id: int) -> Risk | None:
    return db.query(Risk).filter(Risk.id == risk_id).first()


def create_risk(db: Session, payload: RiskCreate) -> Risk:
    risk = Risk(**payload.model_dump())
    db.add(risk)
    db.commit()
    db.refresh(risk)
    return risk


def update_risk(db: Session, risk: Risk, payload: RiskUpdate) -> Risk:
    for field, value in payload.model_dump().items():
        setattr(risk, field, value)
    db.commit()
    db.refresh(risk)
    return risk


def delete_risk(db: Session, risk: Risk) -> None:
    db.delete(risk)
    db.commit()
