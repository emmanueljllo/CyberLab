from sqlalchemy.orm import Session

from ..models.treatment import Treatment
from ..schemas.treatment import TreatmentCreate, TreatmentUpdate


def list_treatments(db: Session) -> list[Treatment]:
    return db.query(Treatment).order_by(Treatment.id).all()


def get_treatment(db: Session, treatment_id: int) -> Treatment | None:
    return db.query(Treatment).filter(Treatment.id == treatment_id).first()


def create_treatment(db: Session, payload: TreatmentCreate) -> Treatment:
    treatment = Treatment(**payload.model_dump())
    db.add(treatment)
    db.commit()
    db.refresh(treatment)
    return treatment


def update_treatment(db: Session, treatment: Treatment, payload: TreatmentUpdate) -> Treatment:
    for field, value in payload.model_dump().items():
        setattr(treatment, field, value)
    db.commit()
    db.refresh(treatment)
    return treatment


def delete_treatment(db: Session, treatment: Treatment) -> None:
    db.delete(treatment)
    db.commit()
