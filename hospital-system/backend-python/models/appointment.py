from sqlalchemy import Column, String, Text, DateTime, Enum
from sqlalchemy.dialects.postgresql import UUID
import uuid
from config.database import Base

class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    patient_id = Column(UUID(as_uuid=True), nullable=False)
    doctor_id = Column(String, nullable=False)  # Cognito user sub
    scheduled_at = Column(DateTime, nullable=False)
    reason = Column(Text)
    status = Column(Enum("scheduled", "completed", "cancelled", name="status_enum"), default="scheduled")
    notes = Column(Text)
