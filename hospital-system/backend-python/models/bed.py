from sqlalchemy import Column, String, Enum, DateTime
from sqlalchemy.dialects.postgresql import UUID
import uuid
from config.database import Base

class Bed(Base):
    __tablename__ = "beds"

    id = Column(String, primary_key=True)  # e.g., "ICU-01"
    ward = Column(String, nullable=False)  # ICU, General, Pediatrics, etc.
    bed_number = Column(String, nullable=False)
    status = Column(Enum("Available", "Occupied", "Reserved", "Maintenance", name="bed_status_enum"), default="Available")
    patient_id = Column(UUID(as_uuid=True))  # Current patient
    assigned_at = Column(DateTime)  # When bed was assigned
