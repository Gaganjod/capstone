import sys
from pathlib import Path

from fastapi.testclient import TestClient

ML_ROOT = Path(__file__).resolve().parents[1]
if str(ML_ROOT) not in sys.path:
    sys.path.insert(0, str(ML_ROOT))

from main import app  # noqa: E402
from src.trainer import LEARNER_FEATURES, AdaptiveMLManager, load_learner_cohort  # noqa: E402


def test_participant_grouped_cohort_has_unique_participants():
    df, meta = load_learner_cohort(n_samples=200, seed=7)
    assert len(df) >= 160
    assert "participantId" in df.columns
    assert meta["unique_participants"] >= 40
    assert meta["contains_simulated_data"] is True


def test_modality_difficulty_temporal_training_and_shap():
    mgr = AdaptiveMLManager()
    mod_res = mgr.train_task("MODALITY_CLASSIFICATION", "xgboost", n_samples=240, seed=42)
    diff_res = mgr.train_task("DIFFICULTY_CLASSIFICATION", "xgboost", n_samples=240, seed=42)
    perf_res = mgr.train_task("PERFORMANCE_PREDICTION", "xgboost", n_samples=240, seed=42)

    assert mod_res["metrics"]["split_type"] == "participant_group_kfold"
    assert 0.0 <= mod_res["metrics"]["test_accuracy"] <= 1.0
    assert mod_res["metrics"]["f1_macro"] >= 0.0
    assert mod_res["metrics"]["confusion_matrix"] is not None
    assert (ML_ROOT / mod_res["artifact_path"]).exists()

    assert diff_res["metrics"]["split_type"] == "participant_group_kfold"
    assert perf_res["metrics"]["split_type"] == "chronological_forward_split"
    assert perf_res["metrics"]["mae"] >= 0.0

    # Verify per-class SHAP TreeExplainer computes non-empty attribution dictionary
    exp = mgr.predict_learner_adaptation(
        {
            "readingAccuracy": 58.0,
            "comprehensionScore": 64.0,
            "averageResponseTime": 8400.0,
            "errorRate": 0.34,
            "audioPerformance": 84.0,
            "textPerformance": 55.0,
            "recentPerformance": 61.0,
        }
    )
    assert exp["shapAvailable"] is True
    assert set(exp["shapValues"].keys()) == set(LEARNER_FEATURES)
    assert exp["predictedClassLabel"] in ("TEXT", "AUDIO_TEXT", "HIGHLIGHTED_TEXT")
    assert exp["baseValue"] is not None


def test_readability_model_a_on_clear_corpus_when_present():
    clear_csv = ML_ROOT / "data" / "external" / "clear_corpus_clean.csv"
    if not clear_csv.exists():
        return
    mgr = AdaptiveMLManager()
    res = mgr.train_task("READABILITY_REGRESSION", "auto", n_samples=1200, seed=42)
    assert res["metrics"]["dataset_source"].startswith("CLEAR Corpus")
    assert res["metrics"]["contains_simulated_data"] is False
    assert res["metrics"]["rmse"] > 0.0
    assert res["metrics"]["r2"] > 0.1

    pred = mgr.predict_text_readability(
        "The calm fox walked over a quiet forest bridge while warm sunlight fell across the clear silver river below."
    )
    assert "predicted_bt_easiness" in pred
    assert pred["suggested_difficulty"] in ("EASY", "MEDIUM", "HARD")


def test_fastapi_endpoints_with_testclient():
    with TestClient(app) as client:
        h = client.get("/health")
        assert h.status_code == 200
        assert h.json()["status"] == "ok"

        exp = client.post(
            "/explain",
            json={
                "readingAccuracy": 89.0,
                "comprehensionScore": 91.0,
                "averageResponseTime": 2600.0,
                "errorRate": 0.05,
                "audioPerformance": 87.0,
                "textPerformance": 90.0,
                "recentPerformance": 90.0,
            },
        )
        assert exp.status_code == 200
        body = exp.json()
        assert body["shapAvailable"] is True
        assert "recommendation" in body

        perf = client.post(
            "/predict-performance",
            json={
                "readingAccuracy": 68.0,
                "comprehensionScore": 72.0,
                "averageResponseTime": 6200.0,
                "errorRate": 0.24,
                "audioPerformance": 84.0,
                "textPerformance": 58.0,
                "recentPerformance": 70.0,
            },
        )
        assert perf.status_code == 200
        pbody = perf.json()
        assert 0.0 <= pbody["predicted_next_accuracy"] <= 100.0
        assert pbody["shapAvailable"] is True
