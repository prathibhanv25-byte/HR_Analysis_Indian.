"""
app.py
------
Flask microservice that serves employee attrition predictions using the
scikit-learn Logistic Regression and Decision Tree models trained by
train_model.py. The Node/Express server calls this over HTTP.

Run:
    python app.py
Listens on:
    http://localhost:5001
"""

import os
import json

import joblib
import numpy as np
import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")

app = Flask(__name__)
CORS(app)

# ---- Load trained artifacts once at startup ----
_preprocessor = None
_log_reg = None
_tree = None
_metadata = None


def load_artifacts():
    global _preprocessor, _log_reg, _tree, _metadata

    required = ["preprocessor.pkl", "logistic_regression.pkl", "decision_tree.pkl", "metadata.json"]
    missing = [f for f in required if not os.path.exists(os.path.join(MODELS_DIR, f))]
    if missing:
        raise FileNotFoundError(
            f"Missing model artifacts {missing} in {MODELS_DIR}. "
            f"Run `python generate_data.py && python train_model.py` first."
        )

    _preprocessor = joblib.load(os.path.join(MODELS_DIR, "preprocessor.pkl"))
    _log_reg = joblib.load(os.path.join(MODELS_DIR, "logistic_regression.pkl"))
    _tree = joblib.load(os.path.join(MODELS_DIR, "decision_tree.pkl"))
    with open(os.path.join(MODELS_DIR, "metadata.json")) as f:
        _metadata = json.load(f)


NUMERIC_DEFAULTS = {
    "experienceYears": 3, "performanceScore": 3, "satisfactionScore": 3, "workLifeBalance": 3,
    "distanceFromHome": 10, "lastPromotionYears": 1, "trainingHours": 12, "projectsCount": 2,
    "salary": 750000, "bonus": 50000,
}
CATEGORICAL_DEFAULTS = {"department": "Engineering", "overTime": "No"}


def employee_to_row(payload: dict) -> pd.DataFrame:
    """Build a single-row DataFrame in the exact column order the preprocessor expects."""
    row = {}
    for key, default in NUMERIC_DEFAULTS.items():
        row[key] = payload.get(key, default)
    for key, default in CATEGORICAL_DEFAULTS.items():
        row[key] = payload.get(key, default)
    return pd.DataFrame([row])


def risk_level_for(prob_pct: float) -> str:
    if prob_pct > 70:
        return "High"
    if prob_pct > 35:
        return "Medium"
    return "Low"


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "modelsLoaded": _log_reg is not None})


@app.route("/predict", methods=["POST"])
def predict():
    if _log_reg is None:
        return jsonify({"error": "Models not loaded. Train the models first."}), 503

    payload = request.get_json(force=True) or {}
    row = employee_to_row(payload)

    try:
        X = _preprocessor.transform(row)
    except Exception as e:
        return jsonify({"error": "Failed to transform input", "details": str(e)}), 400

    lr_prob = float(_log_reg.predict_proba(X)[0, 1])
    dt_prob = float(_tree.predict_proba(X)[0, 1])

    # Ensemble: average the two models for a more stable estimate
    ensemble_prob = (lr_prob + dt_prob) / 2
    probability_pct = round(ensemble_prob * 100, 1)
    prediction = "Leave" if ensemble_prob >= 0.5 else "Stay"
    risk_level = risk_level_for(probability_pct)

    # Confidence: how far the two models agree with each other and how decisive the probability is
    agreement = 1 - abs(lr_prob - dt_prob)
    decisiveness = abs(ensemble_prob - 0.5) * 2
    confidence_score = round(60 + 35 * ((agreement + decisiveness) / 2), 1)

    feature_importance = _metadata["tree_feature_importance"]

    return jsonify({
        "prediction": prediction,
        "probability": probability_pct,
        "riskLevel": risk_level,
        "confidenceScore": min(confidence_score, 99.0),
        "modelBreakdown": {
            "logisticRegression": round(lr_prob * 100, 1),
            "decisionTree": round(dt_prob * 100, 1),
        },
        "featureImportance": feature_importance,
    })


@app.route("/metrics", methods=["GET"])
def metrics():
    """Expose training-time evaluation metrics, useful for a model-quality page in the dashboard."""
    if _metadata is None:
        return jsonify({"error": "Models not loaded."}), 503
    return jsonify(_metadata["metrics"])


if __name__ == "__main__":
    load_artifacts()
    debug_mode = os.environ.get("FLASK_DEBUG", "0") == "1"
    app.run(host="0.0.0.0", port=5001, debug=debug_mode)
