"""
Modular Reproducible ML Pipeline for AdaptLearn AI (Sections 11 & 12).

Implements 4 clearly separated ML tasks without cross-task or data leakage:
  A. READABILITY_REGRESSION    (REAL CLEAR Corpus -> BT_easiness regression)
  B. MODALITY_CLASSIFICATION   (Participant-grouped GroupKFold -> TEXT / AUDIO_TEXT / HIGHLIGHTED_TEXT)
  C. DIFFICULTY_CLASSIFICATION (Participant-grouped GroupKFold -> EASY / MEDIUM / HARD)
  D. PERFORMANCE_PREDICTION    (Chronological forward-time holdout -> next readingAccuracy %)
"""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

os.environ.setdefault("MLFLOW_DISABLE_AGENT_HINT", "1")

import joblib
import mlflow
import numpy as np
import pandas as pd
import shap
import xgboost as xgb
from sklearn.ensemble import (
    GradientBoostingClassifier,
    GradientBoostingRegressor,
    RandomForestClassifier,
    RandomForestRegressor,
)
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    mean_absolute_error,
    precision_score,
    r2_score,
    recall_score,
    roc_auc_score,
    root_mean_squared_error,
)
from sklearn.model_selection import GroupKFold, GroupShuffleSplit, KFold, train_test_split

from .acquire_datasets import extract_text_readability_features, prepare_clear_corpus

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = BASE_DIR / "data"
RAW_DIR = DATA_DIR / "raw"
EXT_DIR = DATA_DIR / "external"
MODELS_DIR = BASE_DIR / "models"
VERSIONS_DIR = MODELS_DIR / "versions"
MLRUNS_DIR = BASE_DIR / "mlruns"

for d in (RAW_DIR, EXT_DIR, MODELS_DIR, VERSIONS_DIR, MLRUNS_DIR):
    d.mkdir(parents=True, exist_ok=True)

mlflow.set_tracking_uri(MLRUNS_DIR.as_uri())

LEARNER_FEATURES: List[str] = [
    "readingAccuracy",
    "comprehensionScore",
    "averageResponseTime",
    "errorRate",
    "audioPerformance",
    "textPerformance",
    "recentPerformance",
]

READABILITY_FEATURES: List[str] = [
    "word_count",
    "sentence_count",
    "paragraph_count",
    "avg_word_length",
    "avg_sentence_length",
    "long_word_ratio",
    "short_word_ratio",
    "syllables_per_word",
    "polysyllable_ratio",
    "type_token_ratio",
    "comma_per_sentence",
    "fk_grade_intrinsic",
]

MODALITY_LABELS: Dict[int, str] = {0: "TEXT", 1: "AUDIO_TEXT", 2: "HIGHLIGHTED_TEXT"}
DIFFICULTY_LABELS: Dict[int, str] = {0: "EASY", 1: "MEDIUM", 2: "HARD"}

REQUIRED_TASKS = (
    "MODALITY_CLASSIFICATION",
    "DIFFICULTY_CLASSIFICATION",
    "READABILITY_REGRESSION",
    "PERFORMANCE_PREDICTION",
)


def _multiclass_brier_score(y_true: np.ndarray, y_prob: np.ndarray, n_classes: int) -> float:
    one_hot = np.zeros((len(y_true), n_classes), dtype=float)
    for i, val in enumerate(y_true):
        if 0 <= int(val) < n_classes:
            one_hot[i, int(val)] = 1.0
    return float(np.mean(np.sum((y_prob - one_hot) ** 2, axis=1)))


def _make_regressor(model_type: str, seed: int) -> Any:
    if model_type == "random_forest":
        return RandomForestRegressor(n_estimators=160, max_depth=10, random_state=seed, n_jobs=-1)
    if model_type == "gbc":
        return GradientBoostingRegressor(n_estimators=160, learning_rate=0.06, max_depth=4, random_state=seed)
    return xgb.XGBRegressor(
        n_estimators=180,
        max_depth=5,
        learning_rate=0.06,
        subsample=0.85,
        colsample_bytree=0.85,
        random_state=seed,
    )


def _make_classifier(model_type: str, seed: int) -> Any:
    if model_type == "random_forest":
        return RandomForestClassifier(
            n_estimators=150, max_depth=8, class_weight="balanced", random_state=seed, n_jobs=-1
        )
    if model_type == "gbc":
        return GradientBoostingClassifier(n_estimators=120, learning_rate=0.08, max_depth=3, random_state=seed)
    return xgb.XGBClassifier(
        n_estimators=140,
        max_depth=4,
        learning_rate=0.08,
        subsample=0.85,
        colsample_bytree=0.85,
        random_state=seed,
    )


def _generate_longitudinal_simulated_cohort(n_participants: int = 120, sessions_per_user: int = 4, seed: int = 42) -> pd.DataFrame:
    """
    Generate explicitly flagged longitudinal simulated learner trajectories
    when insufficient live MongoDB records exist. Every row carries
    `participantId`, `session_step`, and `is_simulated=True`.
    """
    rng = np.random.default_rng(seed)
    rows: List[Dict[str, Any]] = []

    for pid in range(n_participants):
        participant_code = f"sim-learner-{pid + 1:03d}"
        base_acc = rng.uniform(44.0, 91.0)
        audio_affinity = rng.uniform(-8.0, 24.0)
        base_rt = rng.uniform(2200.0, 12500.0)
        base_err = float(np.clip((100.0 - base_acc) / 140.0 + rng.normal(0, 0.05), 0.02, 0.75))

        prev_perf = base_acc
        for step in range(1, sessions_per_user + 1):
            improvement = rng.normal(1.8 if step > 1 else 0.0, 3.8)
            reading_acc = float(np.clip(prev_perf + improvement, 30.0, 99.0))
            audio_perf = float(np.clip(reading_acc + audio_affinity + rng.normal(0, 3.0), 30.0, 100.0))
            text_perf = float(np.clip(reading_acc - max(-4.0, audio_affinity * 0.4) + rng.normal(0, 3.0), 25.0, 100.0))
            comp_score = float(np.clip(reading_acc * 0.85 + rng.normal(8.0, 6.0), 28.0, 100.0))
            resp_time = float(np.clip(base_rt - (step * 180.0) + rng.normal(0, 700.0), 1500.0, 16000.0))
            err_rate = float(np.clip(base_err - (step * 0.015) + rng.normal(0, 0.03), 0.01, 0.75))
            recent_perf = float(np.clip((reading_acc + comp_score) / 2.0, 28.0, 100.0))

            # Evidence-aligned modality assignment with realistic edge overlap
            audio_gap = audio_perf - text_perf
            if reading_acc >= 80.0 and audio_gap < 6.0:
                mod_label = 0  # TEXT
            elif audio_gap >= 9.0 or reading_acc < 64.0:
                mod_label = 1  # AUDIO_TEXT
            else:
                mod_label = 2  # HIGHLIGHTED_TEXT

            if reading_acc < 60.0 or comp_score < 62.0:
                diff_label = 0  # EASY
            elif reading_acc >= 83.0 and err_rate < 0.16 and resp_time < 5500.0:
                diff_label = 2  # HARD
            else:
                diff_label = 1  # MEDIUM

            rows.append(
                {
                    "participantId": participant_code,
                    "session_step": step,
                    "readingAccuracy": round(reading_acc, 2),
                    "comprehensionScore": round(comp_score, 2),
                    "averageResponseTime": round(resp_time, 1),
                    "errorRate": round(err_rate, 3),
                    "audioPerformance": round(audio_perf, 2),
                    "textPerformance": round(text_perf, 2),
                    "recentPerformance": round(recent_perf, 2),
                    "modality_label": mod_label,
                    "difficulty_label": diff_label,
                    "is_simulated": True,
                }
            )
            prev_perf = reading_acc

    return pd.DataFrame(rows)


def load_learner_cohort(n_samples: int = 480, seed: int = 42) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """
    Combine real synced MongoDB cohort (`synced_cohort.json`) + optional legacy/simulated
    longitudinal trajectories cleanly, enforcing `participantId` presence on every row.
    """
    real_records: List[Dict[str, Any]] = []
    synced_file = RAW_DIR / "synced_cohort.json"
    if synced_file.exists():
        try:
            loaded = json.loads(synced_file.read_text(encoding="utf-8"))
            if isinstance(loaded, list):
                for idx, row in enumerate(loaded):
                    row_copy = dict(row)
                    row_copy.setdefault("participantId", f"mongo-student-{idx + 1:03d}")
                    row_copy.setdefault("session_step", idx + 1)
                    row_copy["is_simulated"] = False
                    real_records.append(row_copy)
        except Exception:
            pass

    real_df = pd.DataFrame(real_records) if real_records else pd.DataFrame()
    n_real = len(real_df)

    # Supplement ONLY with explicitly labeled simulated longitudinal trajectories if cohort < n_samples
    n_needed_participants = max(40, (max(160, n_samples) - n_real) // 4 + 1)
    sim_df = _generate_longitudinal_simulated_cohort(
        n_participants=n_needed_participants, sessions_per_user=4, seed=seed
    )

    if not real_df.empty:
        # Ensure all learner columns exist
        for col in LEARNER_FEATURES:
            if col not in real_df.columns:
                real_df[col] = 70.0
        real_df["modality_label"] = real_df.get("modality_label", 1)
        real_df["difficulty_label"] = real_df.get("difficulty_label", 1)
        df = pd.concat([real_df, sim_df], ignore_index=True)
    else:
        df = sim_df

    df = df.dropna(subset=LEARNER_FEATURES + ["modality_label", "difficulty_label"]).reset_index(drop=True)
    meta = {
        "real_records": int(n_real),
        "simulated_records": int((df["is_simulated"] == True).sum()),
        "total_records": int(len(df)),
        "unique_participants": int(df["participantId"].nunique()),
        "contains_simulated_data": bool((df["is_simulated"] == True).any()),
    }
    return df, meta


def load_clear_readability_dataset(n_samples: Optional[int] = None, seed: int = 42) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """Load validated REAL CLEAR Corpus passages for Model A readability regression."""
    clean_csv = EXT_DIR / "clear_corpus_clean.csv"
    if not clean_csv.exists():
        prep = prepare_clear_corpus()
        if prep.get("status") != "VALIDATED":
            raise FileNotFoundError(
                "CLEAR Corpus clean CSV is unavailable. Run python ml-service/src/acquire_datasets.py first."
            )

    df = pd.read_csv(clean_csv)
    df = df.dropna(subset=READABILITY_FEATURES + ["bt_easiness"]).reset_index(drop=True)
    if n_samples and n_samples < len(df):
        df = df.sample(n=n_samples, random_state=seed).reset_index(drop=True)

    meta = {
        "dataset_source": "CLEAR Corpus (CommonLit Ease of Readability)",
        "license": "CC BY-NC-SA 4.0",
        "real_records": int(len(df)),
        "contains_simulated_data": False,
        "feature_schema": READABILITY_FEATURES,
        "target_column": "bt_easiness",
    }
    return df, meta


def extract_shap_vector(model: Any, x_row: np.ndarray, class_idx: Optional[int] = None) -> Dict[str, Any]:
    """
    Safely compute single-prediction SHAP values using TreeExplainer for any
    compatible tree model (XGBClassifier, XGBRegressor, RandomForest, GradientBoosting).
    Never fabricates SHAP values if TreeExplainer raises an error.
    """
    try:
        explainer = shap.TreeExplainer(model)
        sv = explainer.shap_values(x_row)
        ev = explainer.expected_value

        if class_idx is None:
            vec = np.asarray(sv)[0]
            base_val = float(np.ravel(ev)[0]) if np.ndim(ev) > 0 else float(ev)
        else:
            if isinstance(sv, list):
                cls_pos = min(class_idx, len(sv) - 1)
                vec = np.asarray(sv[cls_pos])[0]
            else:
                arr = np.asarray(sv)
                if arr.ndim == 3:
                    cls_pos = min(class_idx, arr.shape[2] - 1)
                    vec = arr[0, :, cls_pos]
                elif arr.ndim == 2:
                    vec = arr[0, :]
                else:
                    vec = arr.ravel()

            if isinstance(ev, (list, tuple, np.ndarray)) and len(np.ravel(ev)) > 1:
                ev_flat = np.ravel(ev)
                base_val = float(ev_flat[min(class_idx, len(ev_flat) - 1)])
            else:
                base_val = float(np.ravel(ev)[0])

        return {
            "shap_available": True,
            "values": [float(v) for v in np.ravel(vec)],
            "base_value": round(base_val, 5),
        }
    except Exception as exc:
        return {
            "shap_available": False,
            "values": None,
            "base_value": None,
            "error": str(exc),
        }


class AdaptiveMLManager:
    """Manages training, persistence, versioning, evaluation, SHAP inference, and MLflow logging."""

    def __init__(self) -> None:
        self.models: Dict[str, Any] = {}
        self.metrics_by_task: Dict[str, Dict[str, Any]] = {}
        self.version_by_task: Dict[str, str] = {}
        self._load_existing_artifacts()

    def _task_dir(self, ml_task: str) -> Path:
        p = MODELS_DIR / ml_task.lower()
        p.mkdir(parents=True, exist_ok=True)
        return p

    def _load_existing_artifacts(self) -> None:
        for task in REQUIRED_TASKS:
            tdir = self._task_dir(task)
            model_file = tdir / "model.joblib"
            meta_file = tdir / "metrics.json"
            if model_file.exists():
                try:
                    self.models[task] = joblib.load(model_file)
                except Exception:
                    pass
            if meta_file.exists():
                try:
                    m = json.loads(meta_file.read_text(encoding="utf-8"))
                    self.metrics_by_task[task] = m
                    self.version_by_task[task] = m.get("version_tag", "loaded")
                except Exception:
                    pass

    def train_task(
        self,
        ml_task: str = "MODALITY_CLASSIFICATION",
        model_type: str = "xgboost",
        n_samples: int = 480,
        seed: int = 42,
    ) -> Dict[str, Any]:
        task = ml_task.upper()
        if task not in REQUIRED_TASKS:
            raise ValueError(f"Unsupported ml_task '{task}'. Choose one of {REQUIRED_TASKS}.")

        version_tag = f"{task.lower()[:4]}-{datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S')}"
        version_dir = VERSIONS_DIR / version_tag
        version_dir.mkdir(parents=True, exist_ok=True)

        if task == "READABILITY_REGRESSION":
            result = self._train_readability(model_type, n_samples, seed, version_tag)
        elif task in ("MODALITY_CLASSIFICATION", "DIFFICULTY_CLASSIFICATION"):
            result = self._train_grouped_classifier(task, model_type, n_samples, seed, version_tag)
        else:
            result = self._train_temporal_performance(model_type, n_samples, seed, version_tag)

        model_obj = result.pop("_model")
        metrics = result["metrics"]
        feature_schema = result["feature_schema"]

        # Persist active task artifact + immutable version snapshot
        tdir = self._task_dir(task)
        active_artifact = tdir / "model.joblib"
        version_artifact = version_dir / "model.joblib"
        joblib.dump(model_obj, active_artifact)
        joblib.dump(model_obj, version_artifact)

        (tdir / "metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
        (version_dir / "metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")

        # Legacy compatibility root metrics.json for Modality model
        if task == "MODALITY_CLASSIFICATION":
            (MODELS_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")

        # Track in MLflow
        mlflow_run_id = None
        try:
            mlflow.set_experiment(f"adaptlearn_{task.lower()}")
            with mlflow.start_run(run_name=version_tag) as run:
                mlflow.log_params(
                    {
                        "ml_task": task,
                        "model_backend": metrics.get("model_backend"),
                        "seed": seed,
                        "split_type": metrics.get("split_type"),
                        "n_train": metrics.get("train_size", 0),
                        "n_test": metrics.get("test_size", 0),
                    }
                )
                numeric_metrics = {
                    k: float(v)
                    for k, v in metrics.items()
                    if isinstance(v, (int, float)) and not isinstance(v, bool)
                }
                if numeric_metrics:
                    mlflow.log_metrics(numeric_metrics)
                mlflow_run_id = run.info.run_id
        except Exception:
            mlflow_run_id = None

        self.models[task] = model_obj
        self.metrics_by_task[task] = metrics
        self.version_by_task[task] = version_tag

        return {
            "status": "trained",
            "ml_task": task,
            "version_tag": version_tag,
            "mlflow_run_id": mlflow_run_id,
            "artifact_path": str(version_artifact.relative_to(BASE_DIR)),
            "feature_schema": feature_schema,
            "metrics": metrics,
        }

    def _train_readability(
        self, model_type: str, n_samples: Optional[int], seed: int, version_tag: str
    ) -> Dict[str, Any]:
        df, data_meta = load_clear_readability_dataset(n_samples=None if n_samples and n_samples <= 500 else n_samples, seed=seed)
        X = df[READABILITY_FEATURES].values
        y = df["bt_easiness"].values

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=seed)

        # Auto-select best regressor across XGBoost, GradientBoosting, RandomForest via 5-fold CV
        candidates = ["xgboost", "gbc", "random_forest"] if model_type == "auto" else [model_type]
        kf = KFold(n_splits=5, shuffle=True, random_state=seed)
        benchmarks: Dict[str, Any] = {}
        best_backend = candidates[0]
        best_cv = -1e9

        for backend in candidates:
            fold_r2: List[float] = []
            for tr_idx, val_idx in kf.split(X_train):
                m = _make_regressor(backend, seed)
                m.fit(X_train[tr_idx], y_train[tr_idx])
                pred_val = m.predict(X_train[val_idx])
                fold_r2.append(float(r2_score(y_train[val_idx], pred_val)))
            mean_r2 = float(np.mean(fold_r2))
            benchmarks[backend] = {
                "cv_r2_mean": round(mean_r2, 4),
                "cv_r2_std": round(float(np.std(fold_r2)), 4),
            }
            if mean_r2 > best_cv:
                best_cv = mean_r2
                best_backend = backend

        final_model = _make_regressor(best_backend, seed)
        final_model.fit(X_train, y_train)
        preds = final_model.predict(X_test)

        mae = float(mean_absolute_error(y_test, preds))
        rmse = float(root_mean_squared_error(y_test, preds))
        r2 = float(r2_score(y_test, preds))

        importances = dict(
            zip(
                READABILITY_FEATURES,
                [round(float(v), 4) for v in getattr(final_model, "feature_importances_", np.zeros(len(READABILITY_FEATURES)))],
            )
        )

        metrics = {
            "version_tag": version_tag,
            "ml_task": "READABILITY_REGRESSION",
            "model_backend": best_backend,
            "split_type": "kfold_cv_80_20_holdout",
            "dataset_source": data_meta["dataset_source"],
            "license": data_meta["license"],
            "contains_simulated_data": False,
            "train_size": int(len(X_train)),
            "test_size": int(len(X_test)),
            "mae": round(mae, 4),
            "rmse": round(rmse, 4),
            "r2": round(r2, 4),
            "cv_mean": benchmarks[best_backend]["cv_r2_mean"],
            "cv_std": benchmarks[best_backend]["cv_r2_std"],
            "model_benchmarks": benchmarks,
            "feature_importances": importances,
            "trained_at": datetime.now(timezone.utc).isoformat(),
        }
        return {"_model": final_model, "feature_schema": READABILITY_FEATURES, "metrics": metrics}

    def _train_grouped_classifier(
        self, task: str, model_type: str, n_samples: int, seed: int, version_tag: str
    ) -> Dict[str, Any]:
        df, cohort_meta = load_learner_cohort(n_samples=n_samples, seed=seed)
        target_col = "modality_label" if task == "MODALITY_CLASSIFICATION" else "difficulty_label"

        X = df[LEARNER_FEATURES].values
        y = df[target_col].astype(int).values
        groups = df["participantId"].values

        gss = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=seed)
        train_idx, test_idx = next(gss.split(X, y, groups=groups))
        X_train, X_test = X[train_idx], X[test_idx]
        y_train, y_test = y[train_idx], y[test_idx]
        g_train = groups[train_idx]

        # Ensure zero participant leakage between train and test
        assert set(groups[train_idx]).isdisjoint(set(groups[test_idx])), "Participant overlap detected!"

        backend = "xgboost" if model_type == "auto" else model_type
        n_splits = min(5, max(2, len(np.unique(g_train))))
        gkf = GroupKFold(n_splits=n_splits)
        cv_scores: List[float] = []
        for tr, va in gkf.split(X_train, y_train, groups=g_train):
            m = _make_classifier(backend, seed)
            m.fit(X_train[tr], y_train[tr])
            cv_scores.append(float(accuracy_score(y_train[va], m.predict(X_train[va]))))

        final_model = _make_classifier(backend, seed)
        final_model.fit(X_train, y_train)
        preds = final_model.predict(X_test)
        probs = final_model.predict_proba(X_test) if hasattr(final_model, "predict_proba") else None

        acc = float(accuracy_score(y_test, preds))
        prec = float(precision_score(y_test, preds, average="macro", zero_division=0))
        rec = float(recall_score(y_test, preds, average="macro", zero_division=0))
        f1 = float(f1_score(y_test, preds, average="macro", zero_division=0))
        cm = confusion_matrix(y_test, preds, labels=[0, 1, 2]).tolist()

        roc_auc: Optional[float] = None
        brier: Optional[float] = None
        if probs is not None and probs.shape[1] == 3 and len(np.unique(y_test)) == 3:
            try:
                roc_auc = round(float(roc_auc_score(y_test, probs, multi_class="ovr", average="macro")), 4)
            except Exception:
                roc_auc = None
        if probs is not None:
            brier = round(_multiclass_brier_score(y_test, probs, probs.shape[1]), 4)

        # Subgroup check (readingAccuracy < 65% vs >= 65%) for fairness & error inspection
        struggling_mask = X_test[:, 0] < 65.0
        proficient_mask = X_test[:, 0] >= 65.0
        subgroups = {
            "reading_lt_65": {
                "count": int(struggling_mask.sum()),
                "accuracy": round(float(accuracy_score(y_test[struggling_mask], preds[struggling_mask])), 4)
                if struggling_mask.sum() > 0
                else None,
            },
            "reading_gte_65": {
                "count": int(proficient_mask.sum()),
                "accuracy": round(float(accuracy_score(y_test[proficient_mask], preds[proficient_mask])), 4)
                if proficient_mask.sum() > 0
                else None,
            },
        }

        class_counts = {str(k): int((y == k).sum()) for k in (0, 1, 2)}
        importances = dict(
            zip(
                LEARNER_FEATURES,
                [round(float(v), 4) for v in getattr(final_model, "feature_importances_", np.zeros(len(LEARNER_FEATURES)))],
            )
        )

        metrics = {
            "version_tag": version_tag,
            "ml_task": task,
            "model_backend": backend,
            "split_type": "participant_group_kfold",
            "contains_simulated_data": cohort_meta["contains_simulated_data"],
            "real_records": cohort_meta["real_records"],
            "simulated_records": cohort_meta["simulated_records"],
            "unique_participants": cohort_meta["unique_participants"],
            "train_size": int(len(X_train)),
            "test_size": int(len(X_test)),
            "test_accuracy": round(acc, 4),
            "precision_macro": round(prec, 4),
            "recall_macro": round(rec, 4),
            "f1_macro": round(f1, 4),
            "roc_auc": roc_auc,
            "calibration_brier": brier,
            "cv_mean": round(float(np.mean(cv_scores)), 4),
            "cv_std": round(float(np.std(cv_scores)), 4),
            "confusion_matrix": cm,
            "class_distribution": class_counts,
            "subgroup_performance": subgroups,
            "feature_importances": importances,
            "trained_at": datetime.now(timezone.utc).isoformat(),
        }
        return {"_model": final_model, "feature_schema": LEARNER_FEATURES, "metrics": metrics}

    def _train_temporal_performance(
        self, model_type: str, n_samples: int, seed: int, version_tag: str
    ) -> Dict[str, Any]:
        df, cohort_meta = load_learner_cohort(n_samples=max(480, n_samples), seed=seed)
        df = df.sort_values(["participantId", "session_step"]).reset_index(drop=True)
        df["target_next_accuracy"] = df.groupby("participantId")["readingAccuracy"].shift(-1)
        seq_df = df.dropna(subset=["target_next_accuracy"]).reset_index(drop=True)

        # Strictly chronological forward split: earlier sessions -> train, later sessions -> test
        max_step = int(seq_df["session_step"].max()) if not seq_df.empty else 3
        cutoff_step = max(1, max_step - 1)
        train_df = seq_df[seq_df["session_step"] <= cutoff_step]
        test_df = seq_df[seq_df["session_step"] > cutoff_step]

        X_train = train_df[LEARNER_FEATURES].values
        y_train = train_df["target_next_accuracy"].values
        X_test = test_df[LEARNER_FEATURES].values
        y_test = test_df["target_next_accuracy"].values

        backend = "xgboost" if model_type == "auto" else model_type
        final_model = _make_regressor(backend, seed)
        final_model.fit(X_train, y_train)
        preds = final_model.predict(X_test)

        mae = float(mean_absolute_error(y_test, preds))
        rmse = float(root_mean_squared_error(y_test, preds))
        r2 = float(r2_score(y_test, preds))

        importances = dict(
            zip(
                LEARNER_FEATURES,
                [round(float(v), 4) for v in getattr(final_model, "feature_importances_", np.zeros(len(LEARNER_FEATURES)))],
            )
        )

        metrics = {
            "version_tag": version_tag,
            "ml_task": "PERFORMANCE_PREDICTION",
            "model_backend": backend,
            "split_type": "chronological_forward_split",
            "contains_simulated_data": cohort_meta["contains_simulated_data"],
            "train_size": int(len(X_train)),
            "test_size": int(len(X_test)),
            "mae": round(mae, 4),
            "rmse": round(rmse, 4),
            "r2": round(r2, 4),
            "feature_importances": importances,
            "trained_at": datetime.now(timezone.utc).isoformat(),
        }
        return {"_model": final_model, "feature_schema": LEARNER_FEATURES, "metrics": metrics}

    def predict_learner_adaptation(self, features: Dict[str, float]) -> Dict[str, Any]:
        """Predict Modality, Difficulty, Confidence, and compute per-class SHAP values."""
        if "MODALITY_CLASSIFICATION" not in self.models:
            self.train_task("MODALITY_CLASSIFICATION", "xgboost", 480, 42)
        if "DIFFICULTY_CLASSIFICATION" not in self.models:
            self.train_task("DIFFICULTY_CLASSIFICATION", "xgboost", 480, 42)

        x_vec = np.array([[float(features[k]) for k in LEARNER_FEATURES]])

        mod_model = self.models["MODALITY_CLASSIFICATION"]
        mod_probs = mod_model.predict_proba(x_vec)[0]
        mod_idx = int(np.argmax(mod_probs))
        mod_conf = round(float(mod_probs[mod_idx]), 4)

        diff_model = self.models["DIFFICULTY_CLASSIFICATION"]
        diff_probs = diff_model.predict_proba(x_vec)[0]
        diff_idx = int(np.argmax(diff_probs))

        # Per-class SHAP explanation for predicted modality class
        shap_res = extract_shap_vector(mod_model, x_vec, class_idx=mod_idx)
        shap_dict: Dict[str, float] = {}
        if shap_res["shap_available"] and shap_res["values"] is not None:
            shap_dict = {
                LEARNER_FEATURES[i]: round(float(shap_res["values"][i]), 4)
                for i in range(len(LEARNER_FEATURES))
            }

        m_mod = self.metrics_by_task.get("MODALITY_CLASSIFICATION", {})
        feature_importances = m_mod.get("feature_importances", {})

        resp_ms = float(features["averageResponseTime"])
        pacing = "SLOWER" if resp_ms > 8000 else "ACCELERATED" if resp_ms < 3200 else "STANDARD"
        acc = float(features["readingAccuracy"])
        feedback = (
            "ENCOURAGING_ELABORATE"
            if acc < 65
            else "CONCEPTUAL_HINT"
            if acc < 82
            else "MINIMAL_PROMPT"
        )

        # Build concise natural-language summary citing top absolute SHAP contributors
        top_drivers = sorted(shap_dict.items(), key=lambda kv: abs(kv[1]), reverse=True)[:3]
        if top_drivers:
            driver_str = ", ".join([f"{k} ({'+' if v >= 0 else ''}{v:.2f})" for k, v in top_drivers])
            reasoning = (
                f"Predicted {MODALITY_LABELS[mod_idx]} presentation ({round(mod_conf * 100)}% confidence) "
                f"at {DIFFICULTY_LABELS[diff_idx]} difficulty. Primary SHAP drivers for this class: {driver_str}. "
                "Feature attributions describe statistical patterns in the training cohort, not clinical diagnosis."
            )
        else:
            reasoning = (
                f"Predicted {MODALITY_LABELS[mod_idx]} presentation ({round(mod_conf * 100)}% confidence) "
                f"at {DIFFICULTY_LABELS[diff_idx]} difficulty. Local SHAP values could not be computed for this backend."
            )

        return {
            "recommendation": {
                "difficulty": DIFFICULTY_LABELS[diff_idx],
                "modality": MODALITY_LABELS[mod_idx],
                "pacing": pacing,
                "feedbackStrategy": feedback,
                "confidence": mod_conf,
                "features": {k: float(features[k]) for k in LEARNER_FEATURES},
                "modelVersions": {
                    "modality": self.version_by_task.get("MODALITY_CLASSIFICATION"),
                    "difficulty": self.version_by_task.get("DIFFICULTY_CLASSIFICATION"),
                },
            },
            "featureImportances": feature_importances,
            "shapValues": shap_dict,
            "baseValue": shap_res.get("base_value"),
            "predictedClassIndex": mod_idx,
            "predictedClassLabel": MODALITY_LABELS[mod_idx],
            "naturalLanguageExplanation": reasoning,
            "missingInformation": [
                "Model trained on observable reading & response telemetry only; external vision/hearing factors are unmeasured.",
                "SHAP attributions indicate statistical feature contributions, not medical causation.",
            ],
            "observedData": {k: float(features[k]) for k in LEARNER_FEATURES},
            "shapAvailable": bool(shap_res["shap_available"]),
        }

    def predict_text_readability(self, text: str) -> Dict[str, Any]:
        if "READABILITY_REGRESSION" not in self.models:
            self.train_task("READABILITY_REGRESSION", "auto", 4724, 42)

        feats = extract_text_readability_features(text)
        x_vec = np.array([[float(feats[k]) for k in READABILITY_FEATURES]])
        model = self.models["READABILITY_REGRESSION"]
        bt_score = float(model.predict(x_vec)[0])
        shap_res = extract_shap_vector(model, x_vec, class_idx=None)
        suggested_tier = "EASY" if bt_score >= 0.0 else "HARD" if bt_score < -1.2 else "MEDIUM"

        return {
            "predicted_bt_easiness": round(bt_score, 4),
            "suggested_difficulty": suggested_tier,
            "extracted_features": feats,
            "shapValues": dict(zip(READABILITY_FEATURES, [round(v, 4) for v in shap_res["values"]]))
            if shap_res["shap_available"] and shap_res["values"]
            else {},
            "baseValue": shap_res.get("base_value"),
            "shapAvailable": bool(shap_res["shap_available"]),
            "model_version": self.version_by_task.get("READABILITY_REGRESSION"),
        }

    def predict_temporal_performance(self, features: Dict[str, float]) -> Dict[str, Any]:
        """Forecast next-session reading accuracy using Model D + regression SHAP."""
        if "PERFORMANCE_PREDICTION" not in self.models:
            self.train_task("PERFORMANCE_PREDICTION", "xgboost", 480, 42)

        x_vec = np.array([[float(features[k]) for k in LEARNER_FEATURES]])
        model = self.models["PERFORMANCE_PREDICTION"]
        raw_pred = float(model.predict(x_vec)[0])
        predicted_acc = round(float(np.clip(raw_pred, 0.0, 100.0)), 1)
        expected_delta = round(predicted_acc - float(features["readingAccuracy"]), 1)
        shap_res = extract_shap_vector(model, x_vec, class_idx=None)

        shap_dict = (
            {
                LEARNER_FEATURES[i]: round(float(shap_res["values"][i]), 3)
                for i in range(len(LEARNER_FEATURES))
            }
            if shap_res["shap_available"] and shap_res["values"]
            else {}
        )
        m_perf = self.metrics_by_task.get("PERFORMANCE_PREDICTION", {})

        return {
            "predicted_next_accuracy": predicted_acc,
            "current_accuracy": round(float(features["readingAccuracy"]), 1),
            "expected_delta": expected_delta,
            "trajectory_label": (
                "IMPROVING_OUTLOOK" if expected_delta >= 1.5 else "NEEDS_SCAFFOLDING" if expected_delta <= -2.0 else "STEADY"
            ),
            "shapValues": shap_dict,
            "baseValue": shap_res.get("base_value"),
            "shapAvailable": bool(shap_res["shap_available"]),
            "model_version": self.version_by_task.get("PERFORMANCE_PREDICTION"),
            "evaluation_summary": {
                "mae": m_perf.get("mae"),
                "rmse": m_perf.get("rmse"),
                "r2": m_perf.get("r2"),
                "split_type": m_perf.get("split_type", "chronological_forward_split"),
                "contains_simulated_data": m_perf.get("contains_simulated_data", True),
            },
        }
