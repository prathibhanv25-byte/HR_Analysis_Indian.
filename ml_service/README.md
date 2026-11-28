# HR Attrition ML Service

A small Flask microservice that serves employee attrition predictions from
two scikit-learn models: **Logistic Regression** and a **Decision Tree**.
The Node/Express server (`../server/mlClient.ts`) calls this over HTTP.

## Setup

```bash
pip install -r requirements.txt
```

## Train the models

```bash
python generate_data.py   # creates employee_data.csv (synthetic, ~3000 rows)
python train_model.py     # trains both models, saves them to ./models
```

`train_model.py` will auto-generate the CSV if it's missing, so in practice
you can just run `python train_model.py` directly. Re-run it any time you
change `generate_data.py` or want to retrain on a new dataset (swap in your
own `employee_data.csv` with the same columns to train on real data instead
of synthetic data).

Training prints accuracy and ROC-AUC for both models and writes
`models/metadata.json` with full metrics, confusion matrices, and feature
importances.

## Run the API

```bash
python app.py
```

Starts the service on `http://localhost:5001`.

## Endpoints

### `GET /health`
Returns `{ "status": "ok", "modelsLoaded": true }`.

### `POST /predict`
Body (all fields optional — sensible defaults are used for anything missing):

```json
{
  "department": "Engineering",
  "experienceYears": 5,
  "performanceScore": 4,
  "satisfactionScore": 1,
  "workLifeBalance": 2,
  "overTime": "Yes",
  "distanceFromHome": 30,
  "lastPromotionYears": 5,
  "trainingHours": 5,
  "projectsCount": 3,
  "salary": 65000,
  "bonus": 3000
}
```

Response:

```json
{
  "prediction": "Leave",
  "probability": 98.6,
  "riskLevel": "High",
  "confidenceScore": 94.0,
  "modelBreakdown": { "logisticRegression": 97.2, "decisionTree": 100.0 },
  "featureImportance": [
    { "feature": "satisfactionScore", "weight": 0.2689 },
    { "feature": "overTime_Yes", "weight": 0.2559 }
  ]
}
```

`probability` and the two `modelBreakdown` values are the ensemble (average)
and per-model probabilities of attrition, as a 0-100 percentage.
`featureImportance` comes from the Decision Tree's Gini importances.

### `GET /metrics`
Returns the training-time evaluation metrics (accuracy, ROC-AUC, confusion
matrix, precision/recall/F1) for both models — useful if you want to build a
"model quality" panel in the dashboard.

## How it fits into the app

`server/mlClient.ts` calls `POST /predict` with the employee's feature
values whenever `predictEmployeeAttrition()` runs (used by the
`/api/predict/:id` and `/api/predict-sandbox` endpoints). If this service
isn't running, the Node server automatically falls back to the JS
heuristic in `server/ai.ts` so the app still works — start `python app.py`
to get real ML-backed predictions.
