import logging
import os

logger = logging.getLogger("conceptvision.ocr")

EASYOCR_AVAILABLE = False
try:
    import easyocr
    EASYOCR_AVAILABLE = True
    logger.info("EasyOCR package is imported.")
except ImportError:
    logger.warning("EasyOCR is not installed. Will use Gemini vision model as the primary OCR engine.")

class OCRService:
    def __init__(self):
        self.reader = None
        if EASYOCR_AVAILABLE:
            try:
                # Initialize EasyOCR reader for English (can add support for other languages later)
                # It downloads model weights automatically if they aren't available locally.
                self.reader = easyocr.Reader(['en'], gpu=False) # CPU by default for stability
                logger.info("EasyOCR reader initialized successfully.")
            except Exception as e:
                logger.error(f"Error initializing EasyOCR: {e}. Fallback to Gemini visual OCR.")
                self.reader = None

    def extract_text(self, image_path: str) -> str:
        """
        Extracts text from an image.
        If EasyOCR is initialized, extracts text using EasyOCR and formats it.
        If EasyOCR is unavailable, returns None, indicating the caller should rely on Gemini.
        """
        if not EASYOCR_AVAILABLE or self.reader is None:
            logger.info("EasyOCR not available, relying on Gemini Vision OCR.")
            return ""

        try:
            logger.info(f"Extracting text from {image_path} using EasyOCR...")
            results = self.reader.readtext(image_path)
            
            # Group text blocks and join with space/newline
            extracted_lines = []
            for bbox, text, prob in results:
                # Only keep text with reasonable confidence
                if prob > 0.2:
                    extracted_lines.append(text)
            
            full_text = "\n".join(extracted_lines)
            logger.info(f"Extracted {len(extracted_lines)} blocks of text.")
            return full_text
        except Exception as e:
            logger.error(f"EasyOCR text extraction failed: {e}. Fallback to Gemini.")
            return ""

ocr_service = OCRService()
