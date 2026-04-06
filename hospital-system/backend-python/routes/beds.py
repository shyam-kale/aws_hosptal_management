from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from config.database import get_db
from models.bed import Bed
from models.patient import Patient
from middleware.auth import get_current_user, require_roles

router = APIRouter(prefix="/api/beds", tags=["beds"])

class BedCreate(BaseModel):
    id: str  # e.g., "ICU-01"
    ward: str
    bed_number: str
    status: str = "Available"

class BedUpdate(BaseModel):
    status: Optional[str] = None
    patient_id: Optional[str] = None

class BedAssignment(BaseModel):
    patient_id: str

# GET all beds
@router.get("/")
def get_beds(db: Session = Depends(get_db), user=Depends(require_roles("doctor", "admin", "nurse"))):
    try:
        beds = db.query(Bed).all()
        result = []
        for bed in beds:
            bed_dict = {
                "id": bed.id,
                "ward": bed.ward,
                "bed_number": bed.bed_number,
                "status": bed.status,
                "patient_id": str(bed.patient_id) if bed.patient_id else None,
                "assigned_at": bed.assigned_at.isoformat() if bed.assigned_at else None,
                "patient_name": None,
                "days_occupied": None
            }
            if bed.patient_id:
                patient = db.query(Patient).filter(Patient.id == bed.patient_id).first()
                if patient:
                    bed_dict["patient_name"] = f"{patient.first_name} {patient.last_name}"
                    if bed.assigned_at:
                        days = (datetime.now() - bed.assigned_at).days
                        bed_dict["days_occupied"] = days
            result.append(bed_dict)
        return result
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

# POST create bed
@router.post("/", status_code=201)
def create_bed(data: BedCreate, db: Session = Depends(get_db), user=Depends(require_roles("admin"))):
    try:
        existing = db.query(Bed).filter(Bed.id == data.id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Bed ID already exists")
        bed = Bed(**data.dict())
        db.add(bed)
        db.commit()
        db.refresh(bed)
        return bed
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

# POST assign bed to patient
@router.post("/{bed_id}/assign")
def assign_bed(bed_id: str, data: BedAssignment, db: Session = Depends(get_db),
               user=Depends(require_roles("doctor", "admin", "nurse"))):
    try:
        bed = db.query(Bed).filter(Bed.id == bed_id).first()
        if not bed:
            raise HTTPException(status_code=404, detail="Bed not found")
        if bed.status == "Occupied":
            raise HTTPException(status_code=400, detail="Bed is already occupied")
        
        patient = db.query(Patient).filter(Patient.id == data.patient_id).first()
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        # Update bed
        bed.status = "Occupied"
        bed.patient_id = data.patient_id
        bed.assigned_at = datetime.now()
        
        # Update patient
        patient.assigned_bed_id = bed_id
        patient.admission_date = datetime.now()
        
        db.commit()
        return {"message": "Bed assigned successfully", "bed_id": bed_id, "patient_id": data.patient_id}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

# POST release bed
@router.post("/{bed_id}/release")
def release_bed(bed_id: str, db: Session = Depends(get_db), user=Depends(require_roles("doctor", "admin", "nurse"))):
    try:
        bed = db.query(Bed).filter(Bed.id == bed_id).first()
        if not bed:
            raise HTTPException(status_code=404, detail="Bed not found")
        
        if bed.patient_id:
            patient = db.query(Patient).filter(Patient.id == bed.patient_id).first()
            if patient:
                patient.assigned_bed_id = None
                patient.admission_date = None
        
        bed.status = "Available"
        bed.patient_id = None
        bed.assigned_at = None
        
        db.commit()
        return {"message": "Bed released successfully"}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

# PUT update bed
@router.put("/{bed_id}")
def update_bed(bed_id: str, data: BedUpdate, db: Session = Depends(get_db), user=Depends(require_roles("admin"))):
    try:
        bed = db.query(Bed).filter(Bed.id == bed_id).first()
        if not bed:
            raise HTTPException(status_code=404, detail="Bed not found")
        for key, value in data.dict(exclude_none=True).items():
            setattr(bed, key, value)
        db.commit()
        db.refresh(bed)
        return bed
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")
