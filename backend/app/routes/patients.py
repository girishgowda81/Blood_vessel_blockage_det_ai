from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.schema import Patient, ScanRecord

router = APIRouter()

@router.get("/")
def get_all_patients(db: Session = Depends(get_db)):
    patients = db.query(Patient).order_by(Patient.created_at.desc()).all()
    
    # Attach their latest scan for preview
    result = []
    for p in patients:
        latest_scan = db.query(ScanRecord).filter(ScanRecord.patient_id == p.id).order_by(ScanRecord.scan_date.desc()).first()
        result.append({
            "id": p.id,
            "name": p.name,
            "age": p.age,
            "gender": p.gender,
            "diabetes": p.diabetes,
            "blood_pressure": p.blood_pressure,
            "cholesterol": p.cholesterol,
            "smoking": p.smoking,
            "created_at": p.created_at,
            "latest_scan": {
                "id": latest_scan.id,
                "blockage": latest_scan.blockage,
                "condition": latest_scan.condition,
                "confidence": latest_scan.confidence,
                "risk_score": latest_scan.risk_score,
                "risk_level": latest_scan.risk_level,
                "recommendation": latest_scan.recommendation,
                "num_scans_analyzed": latest_scan.num_images_analyzed,
                "scan_date": latest_scan.scan_date
            } if latest_scan else None,
            "latest_risk": latest_scan.risk_level if latest_scan else "No Scans",
            "latest_score": latest_scan.risk_score if latest_scan else None,
        })
    return result

@router.get("/{patient_id}")
def get_patient_details(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        return {"error": "Patient not found"}
    
    scans = db.query(ScanRecord).filter(ScanRecord.patient_id == patient_id).order_by(ScanRecord.scan_date.desc()).all()
    
    return {
        "patient": patient,
        "scans": scans
    }

@router.put("/scans/{scan_id}")
def update_scan_record(scan_id: int, is_verified: bool, doctor_notes: str, db: Session = Depends(get_db)):
    scan = db.query(ScanRecord).filter(ScanRecord.id == scan_id).first()
    if not scan:
        return {"error": "Scan not found"}
    
    scan.is_verified = is_verified
    scan.doctor_notes = doctor_notes
    db.commit()
    return {"status": "success"}
