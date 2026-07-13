import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.config import UPLOAD_DIR
from backend.database.connection import engine
from backend.database.base import Base
# Import models to ensure they are registered with Base
from backend.models import database_models
from backend.routes import auth, upload, chat, history

# Auto-create tables in SQLite
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ConceptVision AI API",
    description="Smart Learning Assistant using Computer Vision and Generative AI",
    version="1.0.0"
)

# CORS configurations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount uploads directory to serve uploaded files (images/PDFs) to frontend
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Include routers
app.include_router(auth.router, prefix="/api")
app.include_router(upload.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(history.router, prefix="/api")

@app.get("/")
def read_root():
    return {
        "app": "ConceptVision AI",
        "status": "online",
        "description": "Educational platform combining Computer Vision, OCR and Generative AI"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run("backend.app:app", host="0.0.0.0", port=8000, reload=True)
