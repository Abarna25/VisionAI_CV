import logging
import json
from PIL import Image
import google.generativeai as genai
from backend.config import GEMINI_API_KEY

logger = logging.getLogger("conceptvision.gemini")

# Configure Gemini
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    logger.info("Gemini API configured successfully.")
else:
    logger.warning("GEMINI_API_KEY is not set in environment. Gemini features will require manual key input.")

class GeminiService:
    def __init__(self):
        self.model_name = "gemini-1.5-flash"

    def analyze_educational_content(self, image_path: str, extracted_text: str = "", detections: list = None) -> dict:
        """
        Analyzes the uploaded image along with the OCR extracted text and YOLO/OpenCV bounding boxes.
        Returns a structured dictionary containing explanation, summary, quiz, flashcards, and mindmap.
        """
        if not GEMINI_API_KEY:
            logger.error("Gemini API key is missing. Cannot perform analysis.")
            return self._generate_mock_response("Google Gemini API Key is missing. Please set the GEMINI_API_KEY environment variable in your backend .env file.")

        try:
            logger.info("Opening image for Gemini visual analysis...")
            img = Image.open(image_path)
            
            # Prepare prompt
            prompt = f"""
You are an expert interactive AI tutor. Analyze the provided image of educational content (which may contain text, diagrams, formulas, equations, flowcharts, graphs, or notes).

We have performed some preprocessing and initial detections.
OCR extracted text (might be incomplete):
\"\"\"{extracted_text}\"\"\"

Detected regions of interest:
{json.dumps(detections or [], indent=2)}

Please perform a deep multimodal analysis of this image and the text, and generate a comprehensive study package.
You MUST respond with a JSON object matching the following structure:
{{
  "explanation": {{
    "simple": "A simple explanation of the concept, explained in plain English (suitable for a middle school student).",
    "detailed": "A detailed, deep-dive academic explanation of the concepts, formulas, or diagrams present.",
    "points": [
      "Key takeaway point 1",
      "Key takeaway point 2",
      "Key takeaway point 3"
    ],
    "examples": [
      "Illustrative example or numerical problem 1",
      "Illustrative example 2"
    ],
    "applications": [
      "Real-world application 1 showing why this matters",
      "Real-world application 2"
    ]
  }},
  "summary": "A concise, 2-3 paragraph summary of the topic.",
  "quiz": {{
    "mcq": [
      {{
        "question": "Question text?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correct_answer": "Option B",
        "explanation": "Why this option is correct."
      }}
    ],
    "true_false": [
      {{
        "question": "Statement text?",
        "correct_answer": true,
        "explanation": "Explanation of the answer."
      }}
    ],
    "fill_blanks": [
      {{
        "question": "This is a sentence with a ____ in it.",
        "correct_answer": "word",
        "explanation": "Explanation of the answer."
      }}
    ],
    "short_answer": [
      {{
        "question": "Conceptual short question?",
        "suggested_answer": "What a good answer should mention.",
        "explanation": "Criteria for grading this question."
      }}
    ]
  }},
  "flashcards": [
    {{
      "front": "Front of the flashcard (term, question, or formula name)",
      "back": "Back of the flashcard (definition, explanation, or solved formula)"
    }}
  ],
  "mindmap": {{
    "topic": "Main Central Topic",
    "branches": [
      {{
        "name": "Sub-branch Name",
        "items": ["Concept A", "Concept B"]
      }}
    ]
  }}
}}

Make sure you generate:
- At least 3 MCQs, 2 True/False, 2 Fill-in-the-blanks, and 2 Short Answer questions in the quiz section.
- At least 5 high-quality flashcards.
- A neat, organized mind map structure.

Your response must be valid, parseable JSON and nothing else. Do not wrap the JSON in Markdown code blocks (e.g. do not use ```json).
"""

            logger.info("Sending request to Gemini...")
            model = genai.GenerativeModel(self.model_name)
            
            # Request JSON output
            response = model.generate_content(
                [img, prompt],
                generation_config={"response_mime_type": "application/json"}
            )
            
            response_text = response.text.strip()
            # Clean potential markdown wrappers if they exist
            if response_text.startswith("```json"):
                response_text = response_text[7:]
            if response_text.endswith("```"):
                response_text = response_text[:-3]
            response_text = response_text.strip()

            result = json.loads(response_text)
            logger.info("Successfully analyzed image and parsed JSON response from Gemini.")
            return result

        except Exception as e:
            logger.error(f"Gemini content generation failed: {e}")
            # Try plain text generation as a fallback
            try:
                logger.info("Attempting fallback text generation without strict JSON config...")
                model = genai.GenerativeModel(self.model_name)
                response = model.generate_content([img, prompt])
                response_text = response.text.strip()
                
                # Try to find JSON block in the text
                start_idx = response_text.find("{")
                end_idx = response_text.rfind("}")
                if start_idx != -1 and end_idx != -1:
                    json_str = response_text[start_idx:end_idx+1]
                    return json.loads(json_str)
            except Exception as e2:
                logger.error(f"Fallback Gemini generation also failed: {e2}")
            
            return self._generate_mock_response(f"Failed to generate study content. Error: {str(e)}")

    def chat_about_content(self, query: str, chat_history: list, extracted_text: str, current_explanation: str) -> str:
        """
        Answers a follow-up question. Constrains Gemini to only answer based on the uploaded content context.
        """
        if not GEMINI_API_KEY:
            return "Gemini API key is not configured. Please set the GEMINI_API_KEY to start chat sessions."

        try:
            # Build conversation system prompt
            system_instruction = f"""
You are "ConceptVision AI Chat Assistant", a helpful study buddy.
A student has uploaded an educational image which was processed.
Here is the context extracted from the image:
---
OCR Text Content:
{extracted_text}

AI Generated Explanations:
{current_explanation}
---

Your task:
1. Answer the student's questions, explain equations, clarify diagrams, or explain terms.
2. Rely ONLY on the context of the uploaded content. If the user asks general questions that are NOT relevant to the educational topic or image context, politely decline to answer, stating that you can only answer questions related to the uploaded study material.
3. Be encouraging, clear, and educational. Use bullet points or code formatting where appropriate.
"""
            model = genai.GenerativeModel(
                model_name=self.model_name,
                system_instruction=system_instruction
            )
            
            # Format chat history for Gemini API
            # Gemini chat history list holds objects with role ('user' or 'model') and parts
            contents = []
            for msg in chat_history:
                role = "user" if msg["role"] == "user" else "model"
                contents.append({
                    "role": role,
                    "parts": [msg["message"]]
                })
            
            # Add the new user query
            contents.append({
                "role": "user",
                "parts": [query]
            })

            response = model.generate_content(contents)
            return response.text
        except Exception as e:
            logger.error(f"Gemini Chat failed: {e}")
            return f"I'm sorry, I encountered an error answering your question. Please verify your API key or connection. (Error: {str(e)})"

    def _generate_mock_response(self, error_message: str) -> dict:
        """
        Generates a readable placeholder/mock response when Gemini fails or is unconfigured.
        """
        return {
            "explanation": {
                "simple": f"This is a placeholder explanation because: {error_message}",
                "detailed": "To resolve this, please specify your Gemini API Key in the backend `.env` file and restart the server.",
                "points": ["Check backend .env", "Add GEMINI_API_KEY", "Restart Server"],
                "examples": ["Example: GEMINI_API_KEY=AIzaSy..."],
                "applications": ["Empower complete visual analytics", "Generate interactive quizzes and flashcards"]
            },
            "summary": f"Could not generate summary. Reason: {error_message}",
            "quiz": {
                "mcq": [
                    {
                        "question": "What is required to unlock full analysis?",
                        "options": ["A valid Gemini API Key", "No key needed", "A credit card", "Nothing"],
                        "correct_answer": "A valid Gemini API Key",
                        "explanation": "The API key connects the server to the Google Gemini model for processing."
                    }
                ],
                "true_false": [
                    {
                        "question": "ConceptVision AI uses Gemini for educational summarization.",
                        "correct_answer": True,
                        "explanation": "Gemini serves as the primary cognitive engine for analysis."
                    }
                ],
                "fill_blanks": [
                    {
                        "question": "The environment file where you store your key is called ____.",
                        "correct_answer": ".env",
                        "explanation": ".env files contain local variables configuration."
                    }
                ],
                "short_answer": [
                    {
                        "question": "Explain why Gemini is used in this project.",
                        "suggested_answer": "To translate visual elements and raw OCR text into rich study material.",
                        "explanation": "Gemini analyzes diagrams, graphs, and mathematics, combining it with text."
                    }
                ]
            },
            "flashcards": [
                {"front": "API Key Location", "back": "The `.env` file in the /backend folder."},
                {"front": "ConceptVision", "back": "An educational tool combining OCR, CV, and LLMs."}
            ],
            "mindmap": {
                "topic": "ConceptVision Setup",
                "branches": [
                    {
                        "name": "Backend configuration",
                        "items": ["Create .env file", "Define GEMINI_API_KEY", "Run server"]
                    }
                ]
            }
        }

gemini_service = GeminiService()
