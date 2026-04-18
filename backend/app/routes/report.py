import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

router = APIRouter()

class ReportData(BaseModel):
    name: str
    age: int
    gender: str
    diabetes: bool
    bp: str
    cholesterol: str
    smoking: bool
    blockage: float
    condition: str
    risk_score: float
    risk: str
    clinical_stage: str
    recommendation: str
    confidence: float

REPORTS_DIR = "reports"
os.makedirs(REPORTS_DIR, exist_ok=True)

@router.post("/generate")
def generate_report(data: ReportData):
    pdf_filename = f"{data.name.replace(' ', '_')}_report.pdf"
    pdf_path = os.path.join(REPORTS_DIR, pdf_filename)

    c = canvas.Canvas(pdf_path, pagesize=letter)
    width, height = letter
    
    # Header
    c.setFont("Helvetica-Bold", 16)
    c.drawString(50, height - 50, "-----------------------------------------")
    c.drawString(50, height - 70, "Blood Vessel Blockage Analysis Report")
    c.drawString(50, height - 90, "-----------------------------------------")

    # Patient details
    c.setFont("Helvetica", 12)
    c.drawString(50, height - 130, f"Patient: {data.name}")
    c.drawString(50, height - 150, f"Age: {data.age}")
    c.drawString(50, height - 170, f"Gender: {data.gender}")

    c.drawString(50, height - 210, "Health History:")
    c.drawString(50, height - 230, f"Diabetes: {'Yes' if data.diabetes else 'No'}")
    c.drawString(50, height - 250, f"BP: {data.bp}")
    c.drawString(50, height - 270, f"Cholesterol: {data.cholesterol}")
    c.drawString(50, height - 290, f"Smoking: {'Yes' if data.smoking else 'No'}")

    c.drawString(50, height - 330, "-----------------------------------------")

    # AI Output
    c.setFont("Helvetica-Bold", 14)
    c.drawString(50, height - 370, f"Blockage Level: {data.blockage}%")
    c.drawString(50, height - 390, f"Condition: {data.condition}")
    
    c.setFillColorRGB(0.8, 0, 0)
    c.drawString(50, height - 430, f"Risk Score: {data.risk_score} / 100")
    c.drawString(50, height - 450, f"Risk Level: {data.risk.upper()}")
    c.drawString(50, height - 470, f"Clinical Stage: Stage {data.clinical_stage}")
    
    c.setFillColorRGB(0, 0, 0)
    c.setFont("Helvetica-Bold", 12)
    c.drawString(50, height - 490, "Clinical Recommendations:")
    
    c.setFont("Helvetica", 10)
    y_pos = height - 510
    for line in data.recommendation.split("\n"):
        c.drawString(60, y_pos, f"• {line}")
        y_pos -= 15

    c.setFont("Helvetica", 12)
    c.drawString(50, y_pos - 20, f"AI Support Confidence: {data.confidence}%")
    c.drawString(50, y_pos - 60, "-----------------------------------------")

    c.save()

    return {"pdf_url": f"/api/report/download/{pdf_filename}"}

@router.get("/download/{filename}")
def download_report(filename: str):
    file_path = os.path.join(REPORTS_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path, media_type="application/pdf", filename=filename)
