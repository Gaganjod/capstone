# AdaptLearn AI — Production Deployment Architecture Guide

AdaptLearn AI separates stateless frontend edge rendering from persistent stateful services so no runtime relies on ephemeral serverless filesystems or local SQLite files.

## Recommended Topology

| Service | Host Target | Persistence / Storage | Required Environment Variables |
| --- | --- | --- | --- |
| **Frontend (`frontend/`)** | Vercel | Stateless SSR/RSC | `BACKEND_URL=https://api.<your-domain>` |
| **Backend API (`backend/`)** | Render / Railway / Fly.io / ECS Container | **MongoDB Atlas** (`adaptlearn_ai`) | `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `ML_SERVICE_URL`, `CORS_ORIGIN`, `GEMINI_API_KEY` |
| **ML Service (`ml-service/`)** | Render / Railway / Cloud Run Container | Persistent Disk Volume (`/app/models`, `/app/mlruns`) | `MLFLOW_DISABLE_AGENT_HINT=1`, `PYTHONUNBUFFERED=1` |
| **Database** | MongoDB Atlas (M10+ Replica Set) | Automated daily continuous snapshots + ACID Transactions | `MONGODB_URI` (`mongodb+srv://...`) |

## Why This Split Matters
1. **No Local SQLite or Local Uploaded Artifacts on Vercel**: Serverless edge/lambda invocations reset `/tmp` between requests. All learner profiles, sessions, consent flags, AI interaction logs, dataset provenance records, training runs, and model metrics live in **MongoDB Atlas**.
2. **ML Artifacts & MLflow**: Trained `.joblib` regressors/classifiers and MLflow runs live in persistent container storage on the dedicated Python FastAPI service.
3. **Database Initialization & Backups**:
   - Initialize schema indexes once with `cd backend && npm run build && npm run db:seed`.
   - Enable Atlas Continuous Cloud Backup / Point-in-Time Restore on your `adaptlearn_ai` cluster before onboarding real students.
   - If migrating legacy SQLite records: `cd backend && npm run db:migrate:sqlite`.

## Local Container Stack (Full Reproduction)
```bash
docker compose up --build
```
Services started locally:
- MongoDB 8.0 on `:27017`
- FastAPI ML Service on `:8000`
- Express Backend API on `:5000` (`/api/docs` for OpenAPI UI)
- Next.js Frontend on `:3000`
