# ConceptVision AI: Smart Learning Assistant using Computer Vision and Generative AI

ConceptVision AI is a production-ready, full-stack educational platform that combines Computer Vision (CV), Optical Character Recognition (OCR), and Google Gemini (Generative AI) to convert lecture notes, equations, diagrams, and textbook uploads into personalized interactive study suites.

---

## 🌟 Key Features

1. **OCR Text & Formula Extraction:** Parses handwritten and printed text using EasyOCR with automatic Google Gemini Vision OCR fallback.
2. **Computer Vision Diagram Parsing:** Utilizes OpenCV layout analysis and YOLOv8 object detection to locate graphs, flowcharts, circuit blueprints, equations, and lab equipment.
3. **AI Study Deck Synthesis:** Automatically generates simple and academic explanations, summaries, interactive practice quizzes, interactive study flashcards, and mental mind maps.
4. **Contextual AI Chat Companion:** Allow students to talk with a custom AI tutor. Answers are strictly constrained to the uploaded document context.
5. **Speech Synthesis & Recognition:** Voice Output (text-to-speech) read-aloud for study materials, and speech-to-text voice input for the AI Chatbot.
6. **Export Options:** Bookmark important study decks and download generated notes as markdown guides.
7. **Premium Responsive UI:** Modern glassmorphism design theme with dark mode toggles and micro-animations.

---

## 📂 Project Architecture

```
/conceptvision-ai
├── /backend                    # FastAPI Backend Service
│   ├── app.py                  # API Server entry point
│   ├── config.py               # Environment configuration loader
│   ├── requirements.txt        # Python dependency manifest
│   ├── .env                    # Environment configuration secret file
│   ├── /models                 # Database SQLAlchemy models
│   ├── /routes                 # REST route controllers
│   ├── /services               # Auth validations and Gemini connectors
│   ├── /cv                     # OpenCV preprocessing and YOLO filters
│   └── /ai                     # OCR EasyOCR pipelines
├── /frontend                   # Vite + React Frontend Application
│   ├── src/
│   │   ├── main.tsx            # React application binding entry
│   │   ├── App.tsx             # Route declarations & shell
│   │   ├── index.css           # Global theme, glassmorphism and animations
│   │   ├── /components         # UI Layout elements (Navbar, Sidebar, skeleton loaders)
│   │   ├── /pages              # Authenticated screens (Results, Quizzes, History, Upload)
│   │   ├── /hooks              # Custom hooks (Auth, Toast notification, Speech hooks)
│   │   └── /services           # Axios network configurations
│   ├── tailwind.config.js      # CSS styling guidelines
│   └── package.json            # Node.js package setup
└── README.md                   # System documentation
```

---

## 🛠️ Installation & Setup

### Prerequisites
- **Python 3.8+**
- **Node.js 18+**

---

### 1. Backend Service Configuration

1. Open a terminal and navigate to `/backend`.
2. Create a virtual environment and activate it:
   ```bash
   python -m venv .venv
   .venv\Scripts\activate   # On Windows
   # source .venv/bin/activate  # On macOS/Linux
   ```
3. Install package dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file inside the `/backend` folder and insert your Google Gemini key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   JWT_SECRET=any_strong_jwt_signing_string_here
   DATABASE_URL=sqlite:///./conceptvision.db
   UPLOAD_DIR=./uploads
   ```
5. Launch the FastAPI server:
   ```bash
   python app.py
   ```
   *The server runs at: `http://localhost:8000` (API documentation available at `http://localhost:8000/docs`).*

---

### 2. Frontend Setup

1. Open a new terminal and navigate to `/frontend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Launch the local Vite development server:
   ```bash
   npm run dev
   ```
   *The client dashboard opens at: `http://localhost:5173`.*

---

## 🛡️ Resilient CV & OCR Fallback Pipeline

Installing PyTorch and system-level weights for YOLOv8 and EasyOCR can be heavy:
- **Resilient Fallback:** The backend is designed with a try-except layout parser. If `easyocr` or `ultralytics` fail to load due to missing libraries or restricted environment hardware, the system **gracefully falls back to Google Gemini's multimodal visual analytics**.
- Gemini will directly perform raw OCR and coordinate-mapping of equations and diagrams, maintaining 100% features functionality without crashing.

---

## 🔬 Testing and Verification Flow

1. **Create an account:** Register a user on the Register Page and log in.
2. **Dashboard Overview:** Verify statistics grids reflect current user history.
3. **Upload Notes:** Upload a textbook image page or worksheet formula grid.
4. **Inspect Pipeline:** Follow the animated processing list stages.
5. **Interactive Deck:** Verify tab modules function:
   - Check simple/detailed explanations.
   - Listen to the explanation using the **Volume Speaker Icon** (Text-to-Speech).
   - Complete the **Quiz** and hit submit to view scores.
   - Flip **Flashcards** using the 3D flip trigger.
   - Expand structural nodes in the **Mind Map**.
   - Send follow-up messages in the **AI Chat** using speech recognition dictation.
6. **Export Notes:** Download MD guides and bookmark study targets.
