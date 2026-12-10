"""
AdaptLearn AI — FastAPI Explainable ML Service (v3)
Supports:
  - Model A: CLEAR Corpus Readability Regression
  - Model B: Multimodal Learning Presentation Classification + Per-Class SHAP TreeExplainer
  - Model C: Difficulty Tier Recommendation
  - Model D: Temporal Performance Prediction
  - Reproducible MLflow Run Tracking & Dataset Provenance Audit
"""

from __future__ import annotations

import json
import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Dict, List, Optional

os.environ.setdefault("MLFLOW_DISABLE_AGENT_HINT", "1")

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from src.acquire_datasets import EXT_DIR
from src.trainer import AdaptiveMLManager, RAW_DIR, REQUIRED_TASKS, VERSIONS_DIR

ml_manager = AdaptiveMLManager()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Ensure core inference artifacts exist cleanly without fabricating metrics
    for task in ("MODALITY_CLASSIFICATION", "DIFFICULTY_CLASSIFICATION"):
        if task not in ml_manager.models:
            ml_manager.train_task(ml_task=task, model_type="xgboost", n_samples=480, seed=42)
    if "READABILITY_REGRESSION" not in ml_manager.models and (EXT_DIR / "clear_corpus_clean.csv").exists():
        ml_manager.train_task(ml_task="READABILITY_REGRESSION", model_type="xgboost", n_samples=4724, seed=42)
    if "PERFORMANCE_PREDICTION" not in ml_manager.models:
        ml_manager.train_task(ml_task="PERFORMANCE_PREDICTION", model_type="xgboost", n_samples=480, seed=42)
    yield


app = FastAPI(
    title="AdaptLearn AI ML & Explainable AI Service",
    version="3.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LearnerFeatures(BaseModel):
    readingAccuracy: float = Field(..., ge=0, le=100)
    comprehensionScore: float = Field(..., ge=0, le=100)
    averageResponseTime: float = Field(..., ge=0, le=600000)
    errorRate: float = Field(..., ge=0, le=1)
    audioPerformance: float = Field(..., ge=0, le=100)
    textPerformance: float = Field(..., ge=0, le=100)
    recentPerformance: float = Field(..., ge=0, le=100)


class TrainRequest(BaseModel):
    ml_task: str = "MODALITY_CLASSIFICATION"
    model_type: str = "xgboost"
    n_samples: Optional[int] = 480
    seed: int = 42


class ReadabilityRequest(BaseModel):
    text: str = Field(..., min_length=20, max_length=20000)


class DataSyncRequest(BaseModel):
    data: List[Dict[str, Any]]


@app.get("/health")
def health() -> Dict[str, Any]:
    return {
        "status": "ok",
        "loaded_models": list(ml_manager.models.keys()),
        "active_versions": ml_manager.version_by_task,
    }


@app.post("/data")
def receive_cohort_data(payload: DataSyncRequest) -> Dict[str, Any]:
    target = RAW_DIR / "synced_cohort.json"
    target.write_text(json.dumps(payload.data, indent=2), encoding="utf-8")
    return {
        "status": "synced",
        "record_count": len(payload.data),
        "saved_to": str(target.relative_to(RAW_DIR.parent.parent)),
    }


@app.get("/metrics")
def get_metrics() -> Dict[str, Any]:
    return {
        "status": "ok",
        "tasks": ml_manager.metrics_by_task,
        "modality_metrics": ml_manager.metrics_by_task.get("MODALITY_CLASSIFICATION"),
    }


@app.post("/predict")
def predict(features: LearnerFeatures) -> Dict[str, Any]:
    result = ml_manager.predict_learner_adaptation(features.model_dump())
    return result["recommendation"]


@app.post("/explain")
def explain(features: LearnerFeatures) -> Dict[str, Any]:
    return ml_manager.predict_learner_adaptation(features.model_dump())


@app.post("/predict-readability")
def predict_readability(req: ReadabilityRequest) -> Dict[str, Any]:
    try:
        return ml_manager.predict_text_readability(req.text)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


@app.post("/predict-performance")
def predict_performance(features: LearnerFeatures) -> Dict[str, Any]:
    return ml_manager.predict_temporal_performance(features.model_dump())


@app.post("/train")
def train_model(req: TrainRequest) -> Dict[str, Any]:
    try:
        return ml_manager.train_task(
            ml_task=req.ml_task,
            model_type=req.model_type,
            n_samples=req.n_samples or 480,
            seed=req.seed,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except FileNotFoundError as exc:
        raise HTTPException(status_code=424, detail=str(exc))


@app.post("/retrain")
def retrain_default(model_type: str = "xgboost") -> Dict[str, Any]:
    return ml_manager.train_task(
        ml_task="MODALITY_CLASSIFICATION",
        model_type=model_type,
        n_samples=480,
        seed=42,
    )


@app.get("/versions")
def list_versions() -> Dict[str, Any]:
    items = []
    if VERSIONS_DIR.exists():
        for vdir in sorted(VERSIONS_DIR.iterdir(), reverse=True):
            mfile = vdir / "metrics.json"
            if vdir.is_dir() and mfile.exists():
                try:
                    metrics = json.loads(mfile.read_text(encoding="utf-8"))
                    items.append(
                        {
                            "version_tag": vdir.name,
                            "ml_task": metrics.get("ml_task"),
                            "has_artifact": (vdir / "model.joblib").exists(),
                            "metrics": metrics,
                        }
                    )
                except Exception:
                    continue
    return {"versions": items, "required_tasks": list(REQUIRED_TASKS)}


@app.get("/datasets/audit")
def dataset_audit() -> Dict[str, Any]:
    audit_path = EXT_DIR / "dataset_audit.json"
    if not audit_path.exists():
        return {"datasets": [], "note": "Run python src/acquire_datasets.py to generate audit."}
    return json.loads(audit_path.read_text(encoding="utf-8"))
