from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.database.connection import get_db
from backend.models.database_models import User, Upload, GeneratedContent
from backend.services.auth_service import get_current_user
import json
import os

router = APIRouter(prefix="/history", tags=["Study History"])

@router.get("")
def get_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    uploads = db.query(Upload).filter(Upload.user_id == current_user.id).order_by(Upload.upload_time.desc()).all()
    
    history_list = []
    for upload in uploads:
        filename = os.path.basename(upload.file_path)
        history_list.append({
            "id": upload.id,
            "filename": filename,
            "upload_time": upload.upload_time,
            "has_analysis": upload.generated_content is not None
        })
        
    return {"history": history_list}

@router.get("/{upload_id}")
def get_upload_detail(
    upload_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    upload = db.query(Upload).filter(Upload.id == upload_id, Upload.user_id == current_user.id).first()
    if not upload:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Study record not found."
        )

    # Fetch generated content
    content = db.query(GeneratedContent).filter(GeneratedContent.upload_id == upload.id).first()
    
    analysis = None
    if content:
        try:
            explanation = json.loads(content.explanation) if content.explanation else None
        except Exception:
            explanation = content.explanation
            
        try:
            quiz = json.loads(content.quiz) if content.quiz else None
        except Exception:
            quiz = content.quiz

        try:
            flashcards = json.loads(content.flashcards) if content.flashcards else None
        except Exception:
            flashcards = content.flashcards

        try:
            mindmap = json.loads(content.mindmap) if content.mindmap else None
        except Exception:
            mindmap = content.mindmap

        analysis = {
            "explanation": explanation,
            "summary": content.summary,
            "quiz": quiz,
            "flashcards": flashcards,
            "mindmap": mindmap
        }

    return {
        "upload_id": upload.id,
        "filename": os.path.basename(upload.file_path),
        "upload_time": upload.upload_time,
        "extracted_text": upload.extracted_text,
        "analysis": analysis
    }

@router.delete("/{upload_id}")
def delete_upload(
    upload_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    upload = db.query(Upload).filter(Upload.id == upload_id, Upload.user_id == current_user.id).first()
    if not upload:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Study record not found."
        )

    try:
        # Delete local file if it exists
        if os.path.exists(upload.file_path):
            os.remove(upload.file_path)
            # Check if there is a preprocessed version and delete it
            dir_name = os.path.dirname(upload.file_path)
            base_name = os.path.basename(upload.file_path)
            processed_path = os.path.join(dir_name, "processed_" + base_name)
            if os.path.exists(processed_path):
                os.remove(processed_path)
    except Exception as e:
        # Log and continue deletion from DB
        print(f"Error removing physical files: {e}")

    db.delete(upload)
    db.commit()
    
    return {"message": "Study record deleted successfully."}
