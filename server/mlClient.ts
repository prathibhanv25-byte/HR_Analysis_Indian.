import { Employee } from "./db";

/**
 * Thin HTTP client for the Python Flask ML microservice (ml_service/app.py).
 * That service hosts the trained scikit-learn Logistic Regression and
 * Decision Tree models and does the actual statistical attrition prediction.
 * Start it with:
 *    cd ml_service && python app.py
 */

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:5001";

export interface MlPredictionResponse {
  prediction: "Stay" | "Leave";
  probability: number; // 0-100
  riskLevel: "Low" | "Medium" | "High";
  confidenceScore: number; // 0-100
  modelBreakdown: {
    logisticRegression: number;
    decisionTree: number;
  };
  featureImportance: Array<{ feature: string; weight: number }>;
}

let mlServiceAvailable: boolean | null = null; // cached after first check

export async function isMlServiceAvailable(): Promise<boolean> {
  try {
    const res = await fetch(`${ML_SERVICE_URL}/health`, { signal: AbortSignal.timeout(1500) });
    mlServiceAvailable = res.ok;
    return res.ok;
  } catch {
    mlServiceAvailable = false;
    return false;
  }
}

/**
 * Calls the Python ML microservice's /predict endpoint with the employee's
 * feature values. Returns null (rather than throwing) if the service is
 * unreachable or errors out, so callers can gracefully fall back.
 */
export async function getMlPrediction(emp: Employee): Promise<MlPredictionResponse | null> {
  try {
    const res = await fetch(`${ML_SERVICE_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        department: emp.department,
        experienceYears: emp.experienceYears,
        performanceScore: emp.performanceScore,
        satisfactionScore: emp.satisfactionScore,
        workLifeBalance: emp.workLifeBalance,
        overTime: emp.overTime,
        distanceFromHome: emp.distanceFromHome,
        lastPromotionYears: emp.lastPromotionYears,
        trainingHours: emp.trainingHours,
        projectsCount: emp.projectsCount,
        salary: emp.salary,
        bonus: emp.bonus,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      console.warn(`ML service responded with status ${res.status}`);
      return null;
    }

    return (await res.json()) as MlPredictionResponse;
  } catch (err: any) {
    console.warn("ML service unreachable, falling back to JS heuristic:", err.message);
    return null;
  }
}
