from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from backend.database.connection import get_db
from backend.models.database_models import User, Upload, ChatMessage, GeneratedContent
from backend.services.auth_service import get_current_user
from backend.services.gemini_service import gemini_service
import json

router = APIRouter(prefix="/chat", tags=["AI Chat"])

class ChatRequestSchema(BaseModel):
    upload_id: int
    message: str

@router.post("")
def chat(
    payload: ChatRequestSchema,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify upload exists and belongs to user
    upload = db.query(Upload).filter(Upload.id == payload.upload_id, Upload.user_id == current_user.id).first()
    if not upload:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Upload not found or access denied."
        )

    # Fetch previous messages for this upload
    db_messages = db.query(ChatMessage).filter(ChatMessage.upload_id == upload.id).order_by(ChatMessage.timestamp.asc()).all()
    
    chat_history = []
    for msg in db_messages:
        chat_history.append({
            "role": msg.role,
            "message": msg.message
        })

    # Fetch the generated content context to feed Gemini
    content = db.query(GeneratedContent).filter(GeneratedContent.upload_id == upload.id).first()
    explanation_str = ""
    if content and content.explanation:
        try:
            explanation_data = json.loads(content.explanation)
            explanation_str = f"Simple Explanation:\n{explanation_data.get('simple', '')}\n\nDetailed Explanation:\n{explanation_data.get('detailed', '')}"
        except Exception:
            explanation_str = str(content.explanation)

    # Save user message
    user_msg = ChatMessage(
        upload_id=upload.id,
        role="user",
        message=payload.message
    )
    db.add(user_msg)
    db.commit()

    # Call Gemini to get answer
    assistant_response = gemini_service.chat_about_content(
        query=payload.message,
        chat_history=chat_history,
        extracted_text=upload.extracted_text or "",
        current_explanation=explanation_str
    )

    # Save assistant response
    assistant_msg = ChatMessage(
        upload_id=upload.id,
        role="assistant",
        message=assistant_response
    )
    db.add(assistant_msg)
    db.commit()

    return {
        "role": "assistant",
        "message": assistant_response
    }

@router.get("/{upload_id}/history")
def get_chat_history(
    upload_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    upload = db.query(Upload).filter(Upload.id == upload_id, Upload.user_id == current_user.id).first()
    if not upload:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Upload not found or access denied."
        )
    
    db_messages = db.query(ChatMessage).filter(ChatMessage.upload_id == upload.id).order_by(ChatMessage.timestamp.asc()).all()
    
    messages = []
    for msg in db_messages:
        messages.append({
            "id": msg.id,
            "role": msg.role,
            "message": msg.message,
            "timestamp": msg.timestamp
        })
        
    return {"messages": messages}
