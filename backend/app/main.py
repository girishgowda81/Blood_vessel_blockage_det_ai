from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import analyze, report, dashboard, patients
from fastapi.staticfiles import StaticFiles
from app.database import engine
from app.models import schema

schema.Base.metadata.create_all(bind=engine)

app = FastAPI(title="VascuScan AI+", description="Blood Vessel Blockage Detection API")

import os

# Configure CORS for React frontend
allowed_origins = os.environ.get("ALLOWED_ORIGINS", "*").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(analyze.router, prefix="/api/analyze", tags=["analyze"])
app.include_router(report.router, prefix="/api/report", tags=["report"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["dashboard"])
app.include_router(patients.router, prefix="/api/patients", tags=["patients"])

@app.get("/")
def read_root():
    return {"message": "Welcome to VascuScan AI+ API"}
