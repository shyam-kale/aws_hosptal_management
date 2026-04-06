from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import date
import uuid

from config.database import get_db
from config.aws import s3
from config.settings import settings
from models.patient import Patient
from middleware.auth import get_current_user, require_roles

router = APIRouter(prefix="/api/patients", tags=["patients"])

class PatientCreate(BaseModel):
    first_name: str
    last_name: str
    date_of_birth: date
    gender: str
    contact_number: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    blood_group: Optional[str] = None
    allergies: Optional[str] = None
    medical_history: Optional[str] = None
    assigned_doctor_id: Optional[str] = None

class PatientUpdate(PatientCreate):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None

# GET all patients
@router.get("/")
def get_patients(db: Session = Depends(get_db), user=Depends(require_roles("doctor", "admin"))):
    try:
        return db.query(Patient).all()
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

# GET single patient
@router.get("/{patient_id}")
def get_patient(patient_id: str, db: Session = Depends(get_db), user=Depends(require_roles("doctor", "admin", "nurse"))):
    try:
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        return patient
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

# POST create patient
@router.post("/", status_code=201)
def create_patient(data: PatientCreate, db: Session = Depends(get_db), user=Depends(require_roles("doctor", "admin"))):
    try:
        patient = Patient(**data.dict())
        db.add(patient)
        db.commit()
        db.refresh(patient)
        return patient
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

# PUT update patient
@router.put("/{patient_id}")
def update_patient(patient_id: str, data: PatientUpdate, db: Session = Depends(get_db), user=Depends(require_roles("doctor", "admin"))):
    try:
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        for key, value in data.dict(exclude_none=True).items():
            setattr(patient, key, value)
        db.commit()
        db.refresh(patient)
        return patient
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

# DELETE patient
@router.delete("/{patient_id}")
def delete_patient(patient_id: str, db: Session = Depends(get_db), user=Depends(require_roles("admin"))):
    try:
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        db.delete(patient)
        db.commit()
        return {"message": "Patient deleted"}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

# POST upload document to S3
@router.post("/{patient_id}/documents")
async def upload_document(patient_id: str, file: UploadFile = File(...),
                           db: Session = Depends(get_db), user=Depends(require_roles("doctor", "admin", "nurse"))):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    key = f"patients/{patient_id}/{uuid.uuid4()}-{file.filename}"
    s3.upload_fileobj(file.file, settings.S3_BUCKET_NAME, key)

    keys = patient.document_keys or []
    patient.document_keys = keys + [key]
    db.commit()
    return {"message": "Document uploaded", "key": key}

# GET signed URL for document
@router.get("/{patient_id}/documents/{key:path}")
def get_document_url(patient_id: str, key: str, user=Depends(require_roles("doctor", "admin", "nurse"))):
    url = s3.generate_presigned_url(
        "get_object",
        Params={"Bucket": settings.S3_BUCKET_NAME, "Key": key},
        ExpiresIn=900  # 15 minutes
    )
    return {"url": url}
