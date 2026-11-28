"""
train_model.py
---------------
Trains a Logistic Regression model and a Decision Tree model on the
synthetic employee attrition dataset, evaluates both, and saves the
best-performing pieces (models + preprocessing) to ./models so app.py
can load them at request time.

Run:
    python generate_data.py   # creates employee_data.csv (only needed once)
    python train_model.py
"""

import os
import json

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeClassifier

from generate_data import generate_dataset

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(MODELS_DIR, exist_ok=True)

NUMERIC_FEATURES = [
    "experienceYears", "performanceScore", "satisfactionScore", "workLifeBalance",
    "distanceFromHome", "lastPromotionYears", "trainingHours", "projectsCount",
    "salary", "bonus",
]
CATEGORICAL_FEATURES = ["department", "overTime"]
ALL_FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES
TARGET = "attrition"


def load_or_generate_data() -> pd.DataFrame:
    csv_path = os.path.join(os.path.dirname(__file__), "employee_data.csv")
    if os.path.exists(csv_path):
        return pd.read_csv(csv_path)
    print("employee_data.csv not found, generating synthetic data...")
    df = generate_dataset()
    df.to_csv(csv_path, index=False)
    return df


def build_preprocessor() -> ColumnTransformer:
    return ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), NUMERIC_FEATURES),
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
        ]
    )


def main():
    df = load_or_generate_data()
    X = df[ALL_FEATURES]
    y = df[TARGET]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    preprocessor = build_preprocessor()
    X_train_t = preprocessor.fit_transform(X_train)
    X_test_t = preprocessor.transform(X_test)

    results = {}

    # ---- Logistic Regression ----
    log_reg = LogisticRegression(max_iter=1000, class_weight="balanced")
    log_reg.fit(X_train_t, y_train)
    lr_preds = log_reg.predict(X_test_t)
    lr_probs = log_reg.predict_proba(X_test_t)[:, 1]

    results["logistic_regression"] = {
        "accuracy": round(accuracy_score(y_test, lr_preds), 4),
        "roc_auc": round(roc_auc_score(y_test, lr_probs), 4),
        "confusion_matrix": confusion_matrix(y_test, lr_preds).tolist(),
        "report": classification_report(y_test, lr_preds, output_dict=True),
    }

    # ---- Decision Tree ----
    tree = DecisionTreeClassifier(max_depth=6, min_samples_leaf=20, class_weight="balanced", random_state=42)
    tree.fit(X_train_t, y_train)
    dt_preds = tree.predict(X_test_t)
    dt_probs = tree.predict_proba(X_test_t)[:, 1]

    results["decision_tree"] = {
        "accuracy": round(accuracy_score(y_test, dt_preds), 4),
        "roc_auc": round(roc_auc_score(y_test, dt_probs), 4),
        "confusion_matrix": confusion_matrix(y_test, dt_preds).tolist(),
        "report": classification_report(y_test, dt_preds, output_dict=True),
    }

    # ---- Feature importance (from the tree; also expose LR coefficients) ----
    feature_names = (
        NUMERIC_FEATURES
        + list(preprocessor.named_transformers_["cat"].get_feature_names_out(CATEGORICAL_FEATURES))
    )
    tree_importances = sorted(
        zip(feature_names, tree.feature_importances_), key=lambda x: x[1], reverse=True
    )
    lr_coefficients = sorted(
        zip(feature_names, log_reg.coef_[0]), key=lambda x: abs(x[1]), reverse=True
    )

    # ---- Persist everything app.py needs ----
    joblib.dump(preprocessor, os.path.join(MODELS_DIR, "preprocessor.pkl"))
    joblib.dump(log_reg, os.path.join(MODELS_DIR, "logistic_regression.pkl"))
    joblib.dump(tree, os.path.join(MODELS_DIR, "decision_tree.pkl"))

    metadata = {
        "features": ALL_FEATURES,
        "numeric_features": NUMERIC_FEATURES,
        "categorical_features": CATEGORICAL_FEATURES,
        "encoded_feature_names": feature_names,
        "metrics": results,
        "tree_feature_importance": [{"feature": f, "weight": round(float(w), 4)} for f, w in tree_importances[:8]],
        "logistic_regression_coefficients": [{"feature": f, "weight": round(float(w), 4)} for f, w in lr_coefficients[:8]],
    }
    with open(os.path.join(MODELS_DIR, "metadata.json"), "w") as f:
        json.dump(metadata, f, indent=2)

    print("Training complete.\n")
    print(f"Logistic Regression -> accuracy: {results['logistic_regression']['accuracy']}, "
          f"ROC-AUC: {results['logistic_regression']['roc_auc']}")
    print(f"Decision Tree        -> accuracy: {results['decision_tree']['accuracy']}, "
          f"ROC-AUC: {results['decision_tree']['roc_auc']}")
    print(f"\nModels saved to: {MODELS_DIR}")


if __name__ == "__main__":
    main()
