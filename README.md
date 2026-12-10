# AdaptLearn AI — Multimodal Adaptive Learning & Explainable AI Ecosystem

**Learning That Adapts to You.**

AdaptLearn AI is an accessibility-centered, Explainable AI adaptive learning ecosystem supporting neurodiverse and dyslexic readers through bimodal reading presentation (`TEXT`, `AUDIO_TEXT`, `HIGHLIGHTED_TEXT`), dyslexia-first reading typography controls, per-class SHAP explainability, educator analytics, controlled experimentation, and reproducible MLOps.

---

## Core Architecture

- **Frontend (`frontend/`)**: Next.js 14, React 18, TypeScript, Tailwind CSS, Three.js / React Three Fiber (`HeroScene3D`), Recharts, Web Speech APIs (`speechSynthesis` word-level karaoke sync + consented on-device `SpeechRecognition` oral fluency scoring).
- **Backend (`backend/`)**: Node.js, Express.js, TypeScript, **MongoDB + Mongoose** (`adaptlearn_ai`, 21 normalized collections), JWT access + refresh-token rotation, role-based authorization (`STUDENT`, `TEACHER`, `RESEARCHER`, `ADMIN`), Zod request validation, Swagger OpenAPI UI (`/api/docs`), Gemini structured JSON generation (`gemini-3.5-flash-lite` + moderated fallback), and async background training queue.
- **ML & XAI Service (`ml-service/`)**: Python 3.12, FastAPI, XGBoost, scikit-learn, **SHAP `TreeExplainer`** (exact per-class attributions & base values), `joblib` model artifacts, and **MLflow** run tracking.

### Implemented ML Tasks & Dataset Provenance
- **Model A (`READABILITY_REGRESSION`)**: Trains XGBoost, Gradient Boosting, and Random Forest regressors on intrinsic NLP text features extracted from the public **CLEAR Corpus** (`4,724` leveled passages, `CC BY-NC-SA 4.0`).
- **Model B (`MODALITY_CLASSIFICATION`)**: Classifies `TEXT` / `AUDIO_TEXT` / `HIGHLIGHTED_TEXT` with strict `participantId`-grouped `GroupKFold` validation (`Accuracy`, `Macro Precision/Recall/F1`, `ROC-AUC`, multi-class `Brier` calibration, `Confusion Matrix`, subgroup fairness check).
- **Model C (`DIFFICULTY_CLASSIFICATION`)**: Recommends `EASY` / `MEDIUM` / `HARD` with participant-grouped cross-validation.
- **Model D (`PERFORMANCE_PREDICTION`)**: Forecasts next-session reading accuracy via strictly chronological forward-time splits (`MAE`, `RMSE`, `R²`).
- **ETDD70 (`Zenodo 17513247`, `CC BY 4.0`)**: Audited and documented strictly in isolation (`EYE_TRACKING_BENCHMARK`) — eye-tracking labels are never mapped onto reading modality labels.

---

## Quick Local Setup

### Prerequisites
- Node.js 20+
- Python 3.12+
- MongoDB 8+ running locally on `127.0.0.1:27017` (or MongoDB Atlas `MONGODB_URI`)

### 1. Install Dependencies & Seed Database
```bash
# Backend
cd backend
cp .env.example .env
npm install
npm run build
npm run db:seed

# Frontend
cd ../frontend
npm install

# Python ML Service
cd ../ml-service
python -m pip install -r requirements.txt
python src/acquire_datasets.py
```

### 2. Run Locally
- Windows: run `run_all.bat` (or run each service individually in terminals).
- Docker Compose: `docker compose up --build` (starts MongoDB, FastAPI ML Service, Express API, and Next.js frontend).

### 3. Demo Credentials (`db:seed`)
- **Student**: `alex@student.edu` / `password123`
- **Teacher**: `teacher@adaptlearn.edu` / `password123`
- **Researcher**: `researcher@adaptlearn.edu` / `password123`
- **Admin**: `admin@adaptlearn.edu` / `password123`

---

## Testing & Quality Checks
- Backend TypeCheck & Unit Tests: `cd backend && npm test`
- Frontend TypeCheck, ESLint & Production Build: `cd frontend && npx tsc --noEmit && npm run lint && npm run build`
- Browser End-to-End Suite: `cd frontend && npm run test:e2e`
- ML Pipeline, Leakage & SHAP Tests: `cd ml-service && python -m pytest tests/test_ml_pipeline.py -v`

## Ethical & Safety Guardrails
- AdaptLearn AI is an educational personalization system and **never performs medical or clinical dyslexia diagnosis**.
- Raw student microphone audio from browser SpeechRecognition is **never uploaded or stored** (`audioUploaded: false`).
- Children under 13 require guardian consent metadata during registration, and all research exports strip PII unless explicit research opt-in is enabled.

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Vercel + persistent container hosting architecture.
