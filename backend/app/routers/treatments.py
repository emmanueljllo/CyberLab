from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.risk import Risk
from ..schemas.treatment import TreatmentCreate, TreatmentRead, TreatmentUpdate
from ..services import treatment_service

router = APIRouter(prefix="/api/treatments", tags=["treatments"])


@router.get("", response_model=list[TreatmentRead])
def list_treatments(db: Session = Depends(get_db)):
    return treatment_service.list_treatments(db)


@router.post("", response_model=TreatmentRead, status_code=status.HTTP_201_CREATED)
def create_treatment(payload: TreatmentCreate, db: Session = Depends(get_db)):
    if not db.query(Risk).filter(Risk.id == payload.risk_id).first():
        raise HTTPException(status_code=400, detail="Referenced risk does not exist")
    if payload.start_date and payload.due_date and payload.due_date < payload.start_date:
        raise HTTPException(status_code=422, detail="due_date cannot be earlier than start_date")
    return treatment_service.create_treatment(db, payload)


@router.put("/{treatment_id}", response_model=TreatmentRead)
def update_treatment(treatment_id: int, payload: TreatmentUpdate, db: Session = Depends(get_db)):
    treatment = treatment_service.get_treatment(db, treatment_id)
    if not treatment:
        raise HTTPException(status_code=404, detail="Treatment not found")
    if not db.query(Risk).filter(Risk.id == payload.risk_id).first():
        raise HTTPException(status_code=400, detail="Referenced risk does not exist")
    if payload.start_date and payload.due_date and payload.due_date < payload.start_date:
        raise HTTPException(status_code=422, detail="due_date cannot be earlier than start_date")
    return treatment_service.update_treatment(db, treatment, payload)


@router.delete("/{treatment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_treatment(treatment_id: int, db: Session = Depends(get_db)):
    treatment = treatment_service.get_treatment(db, treatment_id)
    if not treatment:
        raise HTTPException(status_code=404, detail="Treatment not found")
    treatment_service.delete_treatment(db, treatment)
