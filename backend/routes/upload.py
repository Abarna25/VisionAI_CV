import os
import shutil
import uuid
import json
import logging
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from backend.database.connection import get_db
from backend.models.database_models import User, Upload, GeneratedContent
from backend.services.auth_service import get_current_user
from backend.config import UPLOAD_DIR
from backend.cv.cv_service import cv_service
from backend.ai.ai_service import ocr_service
from backend.services.gemini_service import gemini_service

logger = logging.getLogger("conceptvision.upload")

router = APIRouter(prefix="/upload", tags=["Upload & Analyze"])

@router.post("/image")
def upload_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify file extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in [".png", ".jpg", ".jpeg", ".webp"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Supported types: PNG, JPG, JPEG, WEBP."
        )

    # Generate unique file name
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    try:
        # Save file locally
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        logger.info(f"Saved file to {file_path}")

        # Step 1: Preprocess Image with OpenCV
        processed_path = cv_service.preprocess_image(file_path)

        # Step 2: Extract text using EasyOCR
        extracted_text = ocr_service.extract_text(processed_path)

        # Step 3: Detect educational regions with YOLO/OpenCV
        detections = cv_service.detect_educational_objects(processed_path)

        # Step 4: Run Gemini cognitive analysis
        gemini_result = gemini_service.analyze_educational_content(
            image_path=processed_path,
            extracted_text=extracted_text,
            detections=detections
        )

        # Save to database
        db_upload = Upload(
            user_id=current_user.id,
            file_path=file_path,
            extracted_text=extracted_text or "No text extracted by OCR"
        )
        db.add(db_upload)
        db.commit()
        db.refresh(db_upload)

        # Save generated content
        db_content = GeneratedContent(
            upload_id=db_upload.id,
            explanation=json.dumps(gemini_result.get("explanation")),
            summary=gemini_result.get("summary"),
            quiz=json.dumps(gemini_result.get("quiz")),
            flashcards=json.dumps(gemini_result.get("flashcards")),
            mindmap=json.dumps(gemini_result.get("mindmap"))
        )
        db.add(db_content)
        db.commit()

        # Build response matching the required structure
        return {
            "upload_id": db_upload.id,
            "filename": file.filename,
            "extracted_text": db_upload.extracted_text,
            "analysis": gemini_result
        }

    except Exception as e:
        logger.error(f"Image upload processing failed: {e}")
        # Clean up file on error
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process image: {str(e)}"
        )

@router.post("/pdf")
def upload_pdf(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify file extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext != ".pdf":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Only PDF supported at this endpoint."
        )

    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    try:
        # Save PDF locally
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        logger.info(f"Saved PDF to {file_path}")

        # PDF fallback extraction:
        # Try to extract text using a light-weight reader or treat it as text-based input for Gemini
        # We can use pypdf (if we can import it, or we try to load it). Let's use a try-except.
        pdf_text = ""
        try:
            import pypdf
            reader = pypdf.PdfReader(file_path)
            # Extract first 5 pages max to avoid bloating token count
            pages_text = []
            for i in range(min(5, len(reader.pages))):
                text = reader.pages[i].extract_text()
                if text:
                    pages_text.append(text)
            pdf_text = "\n--- PAGE BREAK ---\n".join(pages_text)
            logger.info("pypdf successfully extracted text from PDF")
        except ImportError:
            logger.warning("pypdf is not installed. PDF will be processed by name reference only.")
            pdf_text = f"PDF File: {file.filename}. Content needs direct analysis."
        except Exception as e:
            logger.error(f"Text extraction from PDF failed: {e}")
            pdf_text = f"PDF File: {file.filename}. (Extraction failed)"

        # For PDFs, since we don't have a direct image immediately (unless we run fitz/pdf2image),
        # we can prompt Gemini with the PDF text content directly.
        # This works exceptionally well and is standard!
        if not GEMINI_API_KEY:
            gemini_result = gemini_service._generate_mock_response("Gemini API Key missing")
        else:
            prompt = f"""
You are an expert interactive AI tutor. A student has uploaded an educational PDF document.
Here is the text extracted from the PDF:
\"\"\"{pdf_text}\"\"\"

Please analyze the text and construct a comprehensive study package.
You MUST respond with a JSON object matching the structure:
{{
  "explanation": {{
    "simple": "Simple explanation of the core concept...",
    "detailed": "Detailed analysis...",
    "points": ["Key point 1", "Key point 2"],
    "examples": ["Example 1"],
    "applications": ["Application 1"]
  }},
  "summary": "Summary text...",
  "quiz": {{
    "mcq": [
      {{
        "question": "Question?",
        "options": ["A", "B", "C", "D"],
        "correct_answer": "B",
        "explanation": "Why..."
      }}
    ],
    "true_false": [
      {{
        "question": "Statement?",
        "correct_answer": true,
        "explanation": "Explanation..."
      }}
    ],
    "fill_blanks": [
      {{
        "question": "Sentence ____.",
        "correct_answer": "word",
        "explanation": "Explanation..."
      }}
    ],
    "short_answer": [
      {{
        "question": "Question?",
        "suggested_answer": "Answer...",
        "explanation": "Grading..."
      }}
    ]
  }},
  "flashcards": [
    {{"front": "Term", "back": "Definition"}}
  ],
  "mindmap": {{
    "topic": "Main Topic",
    "branches": [
      {{
        "name": "Branch",
        "items": ["Item A"]
      }}
    ]
  }}
}}
Your response must be valid, parseable JSON and nothing else.
"""
            model = gemini_service.genai.GenerativeModel(gemini_service.model_name)
            response = model.generate_content(prompt, generation_config={"response_mime_type": "application/json"})
            gemini_result = json.loads(response.text.strip())

        # Save to database
        db_upload = Upload(
            user_id=current_user.id,
            file_path=file_path,
            extracted_text=pdf_text
        )
        db.add(db_upload)
        db.commit()
        db.refresh(db_upload)

        # Save generated content
        db_content = GeneratedContent(
            upload_id=db_upload.id,
            explanation=json.dumps(gemini_result.get("explanation")),
            summary=gemini_result.get("summary"),
            quiz=json.dumps(gemini_result.get("quiz")),
            flashcards=json.dumps(gemini_result.get("flashcards")),
            mindmap=json.dumps(gemini_result.get("mindmap"))
        )
        db.add(db_content)
        db.commit()

        return {
            "upload_id": db_upload.id,
            "filename": file.filename,
            "extracted_text": db_upload.extracted_text,
            "analysis": gemini_result
        }

    except Exception as e:
        logger.error(f"PDF upload processing failed: {e}")
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process PDF: {str(e)}"
        )
