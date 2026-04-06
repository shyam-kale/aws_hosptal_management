from sqlalchemy import Column, String, Text, Date, Enum, ARRAY, DateTime
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from config.database import Base

class Patient(Base):
    __tablename__ = "patients"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    date_of_birth = Column(Date, nullable=False)
    gender = Column(Enum("male", "female", "other", name="gender_enum"), nullable=False)
    contact_number = Column(String)
    email = Column(String)
    address = Column(Text)
    blood_group = Column(String)
    allergies = Column(Text)
    medical_history = Column(Text)
    assigned_doctor_id = Column(String)  # Cognito user sub
    document_keys = Column(ARRAY(String), default=[])
    assigned_bed_id = Column(String)  # Bed assignment
    admission_date = Column(DateTime)  # When patient was admitted
