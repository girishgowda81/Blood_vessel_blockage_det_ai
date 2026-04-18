from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.schema import Patient, ScanRecord

router = APIRouter()

@router.get("/metrics")
def get_dashboard_metrics(db: Session = Depends(get_db)):
    total_patients = db.query(Patient).count()
    total_scans = db.query(ScanRecord).count()
    
    # Calculate severe cases
    severe_cases = db.query(ScanRecord).filter(ScanRecord.risk_level == "High").count()
    severe_percentage = (severe_cases / total_scans * 100) if total_scans > 0 else 0
    
    # Calculate average risk
    avg_risk = db.query(func.avg(ScanRecord.risk_score)).scalar()
    avg_risk = round(avg_risk, 1) if avg_risk else 0
    
    # Simple trends: risk score for the last 10 scans
    recent_scans = db.query(ScanRecord).order_by(ScanRecord.scan_date.desc()).limit(10).all()
    trend_data = [{"id": s.id, "date": s.scan_date.strftime("%b %d"), "risk": s.risk_score} for s in reversed(recent_scans)]

    # Stage distribution (Population Health)
    stages = db.query(ScanRecord.clinical_stage, func.count(ScanRecord.id)).group_by(ScanRecord.clinical_stage).all()
    stage_dist = [{"stage": s[0], "count": s[1]} for s in stages if s[0]]

    # Critical Triage Queue (Top 5 highest risk)
    critical_scans = db.query(ScanRecord, Patient).join(Patient, ScanRecord.patient_id == Patient.id).order_by(ScanRecord.risk_score.desc()).limit(5).all()
    critical_queue = [{
        "id": s[0].id,
        "name": s[1].name,
        "risk": s[0].risk_score,
        "stage": s[0].clinical_stage,
        "condition": s[0].condition
    } for s in critical_scans]

    return {
        "total_patients": total_patients,
        "total_scans": total_scans,
        "severe_cases_percentage": round(severe_percentage, 1),
        "average_risk": avg_risk,
        "trends": trend_data,
        "stage_distribution": stage_dist,
        "critical_queue": critical_queue
    }
