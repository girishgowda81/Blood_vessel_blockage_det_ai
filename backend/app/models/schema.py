from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from app.database import Base
from datetime import datetime

class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    age = Column(Integer)
    gender = Column(String)
    diabetes = Column(Boolean)
    blood_pressure = Column(String)
    cholesterol = Column(String)
    smoking = Column(Boolean)
    created_at = Column(DateTime, default=datetime.utcnow)

class ScanRecord(Base):
    __tablename__ = "scan_records"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, index=True) # Could be ForeignKey, but simple is fine
    blockage = Column(Float)
    condition = Column(String)
    confidence = Column(Float)
    risk_score = Column(Float)
    risk_level = Column(String)
    clinical_stage = Column(String)
    recommendation = Column(String)
    heatmap_data = Column(String) # Store base64 heatmap
    is_verified = Column(Boolean, default=False)
    doctor_notes = Column(String)
    stroke_risk_prob = Column(Float)
    num_images_analyzed = Column(Integer)
    scan_date = Column(DateTime, default=datetime.utcnow)
