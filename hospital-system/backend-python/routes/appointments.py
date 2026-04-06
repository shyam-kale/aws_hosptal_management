from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from config.database import get_db
from models.appointment import Appointment
from middleware.auth import get_current_user, require_roles

router = APIRouter(prefix="/api/appointments", tags=["appointments"])

class AppointmentCreate(BaseModel):
    patient_id: str
    scheduled_at: datetime
    reason: Optional[str] = None
    notes: Optional[str] = None

class AppointmentUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None
    scheduled_at: Optional[datetime] = None

# GET all appointments
@router.get("/")
def get_appointments(db: Session = Depends(get_db), user=Depends(require_roles("doctor", "admin", "nurse"))):
    try:
        return db.query(Appointment).order_by(Appointment.scheduled_at).all()
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

# GET appointments by patient
@router.get("/patient/{patient_id}")
def get_patient_appointments(patient_id: str, db: Session = Depends(get_db),
                              user=Depends(require_roles("doctor", "admin", "nurse"))):
    try:
        return db.query(Appointment).filter(Appointment.patient_id == patient_id).all()
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

# POST create appointment
@router.post("/", status_code=201)
def create_appointment(data: AppointmentCreate, db: Session = Depends(get_db),
                        user=Depends(require_roles("doctor", "admin"))):
    try:
        appointment = Appointment(**data.dict(), doctor_id=user["sub"])
        db.add(appointment)
        db.commit()
        db.refresh(appointment)
        return appointment
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

# PUT update appointment
@router.put("/{appointment_id}")
def update_appointment(appointment_id: str, data: AppointmentUpdate,
                        db: Session = Depends(get_db), user=Depends(require_roles("doctor", "admin"))):
    try:
        appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
        if not appointment:
            raise HTTPException(status_code=404, detail="Appointment not found")
        for key, value in data.dict(exclude_none=True).items():
            setattr(appointment, key, value)
        db.commit()
        db.refresh(appointment)
        return appointment
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")
