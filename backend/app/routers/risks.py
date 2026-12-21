from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas.risk import RiskCreate, RiskRead, RiskUpdate
from ..services import risk_service

router = APIRouter(prefix="/api/risks", tags=["risks"])


@router.get("", response_model=list[RiskRead])
def list_risks(db: Session = Depends(get_db)):
    return risk_service.list_risks(db)


@router.post("", response_model=RiskRead, status_code=status.HTTP_201_CREATED)
def create_risk(payload: RiskCreate, db: Session = Depends(get_db)):
    try:
        return risk_service.create_risk(db, payload)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Risk code already exists") from exc


@router.get("/{risk_id}", response_model=RiskRead)
def get_risk(risk_id: int, db: Session = Depends(get_db)):
    risk = risk_service.get_risk(db, risk_id)
    if not risk:
        raise HTTPException(status_code=404, detail="Risk not found")
    return risk


@router.put("/{risk_id}", response_model=RiskRead)
def update_risk(risk_id: int, payload: RiskUpdate, db: Session = Depends(get_db)):
    risk = risk_service.get_risk(db, risk_id)
    if not risk:
        raise HTTPException(status_code=404, detail="Risk not found")
    try:
        return risk_service.update_risk(db, risk, payload)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Risk code already exists") from exc


@router.delete("/{risk_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_risk(risk_id: int, db: Session = Depends(get_db)):
    risk = risk_service.get_risk(db, risk_id)
    if not risk:
        raise HTTPException(status_code=404, detail="Risk not found")
    risk_service.delete_risk(db, risk)
