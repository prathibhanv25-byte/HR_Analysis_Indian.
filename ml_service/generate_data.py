"""
generate_data.py
----------------
Generates a synthetic employee attrition dataset that mirrors the fields
used by the Node/Express Employee model (server/db.ts), so the trained
ML models line up exactly with what the app sends at predict time.

Run:
    python generate_data.py
Produces:
    employee_data.csv  (~3000 rows)
"""

import numpy as np
import pandas as pd

RANDOM_SEED = 42
N_ROWS = 3000

np.random.seed(RANDOM_SEED)

DEPARTMENTS = ["Engineering", "Sales", "Marketing", "Human Resources", "Finance", "Operations"]


def generate_dataset(n=N_ROWS) -> pd.DataFrame:
    department = np.random.choice(DEPARTMENTS, size=n)
    experience_years = np.random.randint(0, 25, size=n)
    performance_score = np.random.randint(1, 6, size=n)
    satisfaction_score = np.random.randint(1, 6, size=n)
    work_life_balance = np.random.randint(1, 6, size=n)
    over_time = np.random.choice(["Yes", "No"], size=n, p=[0.3, 0.7])
    distance_from_home = np.random.randint(1, 40, size=n)
    last_promotion_years = np.random.randint(0, 8, size=n)
    training_hours = np.random.randint(0, 60, size=n)
    projects_count = np.random.randint(1, 8, size=n)
    salary = (experience_years * 130000 + 400000 + np.random.normal(0, 250000, size=n)).round(0)
    salary = np.clip(salary, 300000, None)
    bonus = (salary * np.random.uniform(0.02, 0.15, size=n)).round(0)

    df = pd.DataFrame({
        "department": department,
        "experienceYears": experience_years,
        "performanceScore": performance_score,
        "satisfactionScore": satisfaction_score,
        "workLifeBalance": work_life_balance,
        "overTime": over_time,
        "distanceFromHome": distance_from_home,
        "lastPromotionYears": last_promotion_years,
        "trainingHours": training_hours,
        "projectsCount": projects_count,
        "salary": salary,
        "bonus": bonus,
    })

    # ---- Build a realistic latent "attrition risk" signal, then sample a label ----
    # Coefficients roughly mirror the JS heuristic already in server/ai.ts, so the
    # trained model's behavior stays consistent with the rest of the app.
    z = (
        -2.0
        + 1.8 * (df["overTime"] == "Yes").astype(int)
        + 1.4 * (df["satisfactionScore"] <= 2).astype(int)
        + 1.1 * (df["workLifeBalance"] <= 2).astype(int)
        + 1.2 * (df["lastPromotionYears"] >= 4).astype(int)
        + 0.9 * (df["distanceFromHome"] > 20).astype(int)
        + 1.0 * ((df["performanceScore"] >= 4) & (df["salary"] < df["experienceYears"] * 130000 + 400000)).astype(int)
        - 1.0 * (df["satisfactionScore"] == 5).astype(int)
        - 0.7 * (df["workLifeBalance"] == 5).astype(int)
        - 0.03 * df["trainingHours"] / 10
    )

    noise = np.random.normal(0, 0.35, size=n)
    prob = 1 / (1 + np.exp(-(z + noise)))
    attrition = (np.random.rand(n) < prob).astype(int)

    df["attrition"] = attrition
    return df


if __name__ == "__main__":
    dataset = generate_dataset()
    out_path = "employee_data.csv"
    dataset.to_csv(out_path, index=False)
    print(f"Generated {len(dataset)} rows -> {out_path}")
    print(f"Attrition rate: {dataset['attrition'].mean() * 100:.1f}%")
