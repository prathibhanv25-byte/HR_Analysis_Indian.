import React, { useState, useEffect } from "react";
import { 
  Brain, 
  Search, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle, 
  ArrowRight, 
  Coins, 
  GraduationCap, 
  TrendingUp,
  Sliders,
  HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Employee, PredictionResult } from "../types";

interface PredictorModuleProps {
  selectedEmployeeId: string;
  setSelectedEmployeeId: (id: string) => void;
}

export default function PredictorModule({ 
  selectedEmployeeId, 
  setSelectedEmployeeId 
}: PredictorModuleProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [currentEmp, setCurrentEmp] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(false);
  const [predicting, setPredicting] = useState(false);
  
  // Sandbox Sliders State
  const [overTime, setOverTime] = useState<"Yes" | "No">("No");
  const [satisfactionScore, setSatisfactionScore] = useState(3);
  const [workLifeBalance, setWorkLifeBalance] = useState(3);
  const [salary, setSalary] = useState(800000);
  const [lastPromotionYears, setLastPromotionYears] = useState(1);

  // Prediction Result State
  const [result, setResult] = useState<PredictionResult | null>(null);

  // Load employees for search dropdown (limit to 150)
  useEffect(() => {
    const fetchDropdown = async () => {
      try {
        const res = await fetch("/api/employees?limit=150");
        const data = await res.json();
        setEmployees(data.employees || []);
      } catch (err) {
        console.error("Error loading dropdown:", err);
      }
    };
    fetchDropdown();
  }, []);

  // Fetch full employee details when selected
  useEffect(() => {
    if (!selectedEmployeeId) return;
    
    const fetchEmpDetails = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/employees/${selectedEmployeeId}`);
        const data = await res.json();
        setCurrentEmp(data);
        
        // Hydrate sandbox fields to match employee's starting values
        setOverTime(data.overTime);
        setSatisfactionScore(data.satisfactionScore);
        setWorkLifeBalance(data.workLifeBalance);
        setSalary(data.salary);
        setLastPromotionYears(data.lastPromotionYears);
        setResult(null); // Clear previous results
      } catch (err) {
        console.error("Error loading employee details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEmpDetails();
  }, [selectedEmployeeId]);

  // Handle Simulation Predict Request
  const handleRunPrediction = async () => {
    if (!selectedEmployeeId) return;
    setPredicting(true);
    try {
      const res = await fetch("/api/predict-sandbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedEmployeeId,
          overTime,
          satisfactionScore,
          workLifeBalance,
          salary,
          lastPromotionYears
        })
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error("Prediction failed:", err);
    } finally {
      setPredicting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Selector Dashboard Header */}
      <div className="p-6 bg-slate-900 text-white rounded-none border-l-4 border-l-blue-600 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="font-bold text-xs uppercase tracking-widest flex items-center gap-2">
            <Brain className="w-5 h-5 text-blue-400" />
            AI Sandbox Attrition Simulator
          </h4>
          <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Select any employee, adjust engagement parameters, and simulate retention outcomes under custom what-if actions</p>
        </div>
        
        {/* Dropdown Employee Selector */}
        <div className="relative w-full md:w-80 shrink-0">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="w-4 h-4 text-slate-400" />
          </span>
          <select
            value={selectedEmployeeId}
            id="predict-employee-select"
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-none focus:outline-none text-white font-bold uppercase tracking-wider"
          >
            <option value="" className="text-slate-800 bg-white">Choose Employee to Analyze...</option>
            {employees.map(e => (
              <option key={e.id} value={e.id} className="text-slate-850 bg-white">{e.name} ({e.id} - {e.department})</option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-none h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Main Sandbox Grid */}
      <AnimatePresence>
        {!loading && currentEmp && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* LEFT COLUMN: Sandbox Sliders */}
            <div className="bg-white p-6 border border-slate-200 border-l-4 border-l-indigo-600 rounded-none shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                  <Sliders className="w-4 h-4 text-slate-500" />
                  What-If Parameters
                </span>
                <span className="text-[9px] px-2.5 py-1 bg-slate-100 text-slate-600 border border-slate-200 font-mono font-bold uppercase tracking-widest rounded-none">Active Profile</span>
              </div>

              {/* Slider 1: Overtime */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between font-bold text-[10px] text-slate-500 uppercase tracking-widest">
                  <span>Requirement for Overtime</span>
                  <span className="text-slate-800">{overTime}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setOverTime("No")}
                    className={`flex-1 py-2.5 text-[10px] font-bold uppercase tracking-widest rounded-none border transition-all ${
                      overTime === "No" 
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100" 
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    No Overtime
                  </button>
                  <button
                    onClick={() => setOverTime("Yes")}
                    className={`flex-1 py-2.5 text-[10px] font-bold uppercase tracking-widest rounded-none border transition-all ${
                      overTime === "Yes" 
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100" 
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    Required Overtime
                  </button>
                </div>
              </div>

              {/* Slider 2: Job Satisfaction */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between font-bold text-[10px] text-slate-500 uppercase tracking-widest">
                  <span>Job Satisfaction Score</span>
                  <span className="text-indigo-600 font-mono">{satisfactionScore} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={satisfactionScore}
                  onChange={(e) => setSatisfactionScore(Number(e.target.value))}
                  className="w-full accent-indigo-600 h-1 bg-slate-100 rounded-none cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-400 font-mono uppercase tracking-wider">
                  <span>1 (Critical)</span>
                  <span>5 (Outstanding)</span>
                </div>
              </div>

              {/* Slider 3: Work Life Balance */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between font-bold text-[10px] text-slate-500 uppercase tracking-widest">
                  <span>Work Life Balance Rating</span>
                  <span className="text-indigo-600 font-mono">{workLifeBalance} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={workLifeBalance}
                  onChange={(e) => setWorkLifeBalance(Number(e.target.value))}
                  className="w-full accent-indigo-600 h-1 bg-slate-100 rounded-none cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-400 font-mono uppercase tracking-wider">
                  <span>1 (Poor)</span>
                  <span>5 (Excellent)</span>
                </div>
              </div>

              {/* Slider 4: Base Compensation */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between font-bold text-[10px] text-slate-500 uppercase tracking-widest">
                  <span>Base Compensation (₹/yr)</span>
                  <span className="text-indigo-600 font-mono">₹{salary.toLocaleString("en-IN")}</span>
                </div>
                <input
                  type="range"
                  min="300000"
                  max="6000000"
                  step="25000"
                  value={salary}
                  onChange={(e) => setSalary(Number(e.target.value))}
                  className="w-full accent-indigo-600 h-1 bg-slate-100 rounded-none cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-400 font-mono uppercase tracking-wider">
                  <span>₹3L</span>
                  <span>₹60L</span>
                </div>
              </div>

              {/* Slider 5: Promotion Years */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between font-bold text-[10px] text-slate-500 uppercase tracking-widest">
                  <span>Years Since Last Promotion</span>
                  <span className="text-indigo-600 font-mono">{lastPromotionYears} Year(s)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="6"
                  step="1"
                  value={lastPromotionYears}
                  onChange={(e) => setLastPromotionYears(Number(e.target.value))}
                  className="w-full accent-indigo-600 h-1 bg-slate-100 rounded-none cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-400 font-mono uppercase tracking-wider">
                  <span>0 (Promoted This Year)</span>
                  <span>6+ Years (Stagnant)</span>
                </div>
              </div>

              {/* Trigger Button */}
              <button
                onClick={handleRunPrediction}
                disabled={predicting}
                id="run-predict-button"
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-none text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 shadow-md shadow-indigo-100 disabled:opacity-50"
              >
                {predicting ? (
                  <>
                    <div className="animate-spin rounded-none h-4 w-4 border-t-2 border-b-2 border-white"></div>
                    Executing ML Simulation...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-white" />
                    Analyze Attrition Forecast
                  </>
                )}
              </button>
            </div>

            {/* RIGHT COLUMNS: Prediction Results */}
            <div className="lg:col-span-2 space-y-6">
              {!result ? (
                <div className="bg-slate-50 border border-dashed border-slate-200 rounded-none p-12 text-center h-full flex flex-col items-center justify-center space-y-3">
                  <Brain className="w-10 h-10 text-slate-300 animate-pulse" />
                  <h5 className="font-bold text-slate-700 text-xs uppercase tracking-widest">Awaiting Simulation Trigger</h5>
                  <p className="text-[10px] text-slate-400 max-w-sm uppercase font-mono tracking-wider leading-relaxed">Adjust any engagement sliders on the left and click "Analyze Attrition Forecast" to execute the dynamic retention model.</p>
                </div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  {/* Results KPI Summary Card */}
                  <div className="bg-white border border-slate-200 rounded-none p-6 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    {/* Ring score */}
                    <div className="flex flex-col items-center space-y-2">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Attrition Probability</span>
                      <div className="relative w-28 h-28 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle cx="56" cy="56" r="48" stroke="#E2E8F0" strokeWidth="8" fill="transparent" />
                          <circle 
                            cx="56" 
                            cy="56" 
                            r="48" 
                            stroke={result.prediction === "Leave" ? "#EF4444" : "#10B981"} 
                            strokeWidth="8" 
                            fill="transparent" 
                            strokeDasharray={301.6}
                            strokeDashoffset={301.6 - (301.6 * result.probability) / 100}
                            className="transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <div className="absolute text-center">
                          <span className="text-2xl font-black text-slate-800 font-mono">{result.probability}%</span>
                          <span className="text-[9px] text-slate-400 block mt-0.5 uppercase font-bold tracking-wider">
                            {result.prediction === "Leave" ? "Leave Risk" : "Retained"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Risk Level Badge */}
                    <div className="text-center md:text-left space-y-2">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Attrition Risk Profile</span>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 border border-red-100 rounded-none font-bold text-[9px] uppercase tracking-widest font-mono">
                        {result.prediction === "Leave" ? (
                          <>
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                            {result.riskLevel} Risk
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            Stable (Low Risk)
                          </>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        The model predicts this employee will likely <span className="font-bold">{result.prediction === "Leave" ? "LEAVE" : "STAY"}</span> based on these engagement ratios.
                      </p>
                    </div>

                    {/* Confidence score */}
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-none space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Model Confidence</span>
                      <span className="text-2xl font-extrabold text-slate-800 block font-mono">{result.confidenceScore}%</span>
                      <span className="text-[9px] text-slate-400 uppercase font-mono tracking-wider block">Based on enterprise gradient-boosted historical calibrations.</span>
                    </div>
                  </div>

                  {/* Factor Weight Importance & Retention Plan Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Feature Weight bar chart list */}
                    <div className="bg-white p-6 border border-slate-200 border-l-4 border-l-rose-500 rounded-none shadow-sm space-y-4">
                      <span className="text-[10px] uppercase font-bold text-slate-800 tracking-widest block">Decision Weights</span>
                      <div className="space-y-3">
                        {result.featureImportance.map((f, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold">
                              <span className="text-slate-600">{f.feature}</span>
                              <span className="font-mono text-slate-400">{f.weight}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-none overflow-hidden border border-slate-200">
                              <div 
                                className={`h-full rounded-none ${result.prediction === "Leave" ? "bg-red-500" : "bg-blue-600"}`}
                                style={{ width: `${f.weight}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* AI Retention Action Plan */}
                    <div className="bg-white p-6 border border-slate-200 border-l-4 border-l-emerald-500 rounded-none shadow-sm space-y-4">
                      <span className="text-[10px] uppercase font-bold text-slate-800 tracking-widest flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-emerald-600" />
                        AI Retention Playbook
                      </span>
                      <ul className="text-xs space-y-2.5 text-slate-600 font-medium">
                        {result.retentionPlan.map((p, idx) => (
                          <li key={idx} className="flex gap-2 leading-relaxed">
                            <ArrowRight className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Promotion and Salary Increments */}
                  <div className="p-6 bg-white border border-slate-200 rounded-none shadow-sm space-y-4">
                    <span className="text-[10px] uppercase font-bold text-slate-850 tracking-wider block pb-2 border-b border-slate-100">Reward and Compensation Calibration Recommendation</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {/* Promotion Card */}
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-none space-y-2">
                        <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-slate-700">
                          <TrendingUp className="w-4 h-4 text-amber-500" />
                          Promotion Recommendation
                        </div>
                        <div className="space-y-1.5 text-slate-600">
                          <span className="block font-medium">Eligibility: <span className="font-bold text-slate-800">{result.promotionRecommendation.eligible ? "Eligible Now" : "Review in Next Cycle"}</span></span>
                          <span className="block font-medium">Recommended Title: <span className="font-bold text-slate-800">{result.promotionRecommendation.recommendedDesignation}</span></span>
                          <span className="block font-medium">Timeline: <span className="font-bold text-slate-800">{result.promotionRecommendation.suggestedTimeline}</span></span>
                          <p className="text-[11px] text-slate-400 italic font-serif mt-1 border-t pt-1 border-slate-200">{result.promotionRecommendation.reasons}</p>
                        </div>
                      </div>

                      {/* Salary Adjustment Card */}
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-none space-y-2">
                        <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-slate-700">
                          <Coins className="w-4 h-4 text-teal-500" />
                          Adjust Base Increment
                        </div>
                        <div className="space-y-1.5 text-slate-600">
                          <span className="block font-medium">Proposed Increase: <span className="font-bold text-green-600">+{result.salaryRecommendation.recommendedIncrementPercent}% Raise</span></span>
                          <span className="block font-medium">Simulated Salary: <span className="font-bold text-slate-800 font-mono">₹{result.salaryRecommendation.newSalary.toLocaleString("en-IN")}/yr</span></span>
                          <span className="block font-medium">Adjusted Budget Impact: <span className="font-bold text-slate-800 font-mono">₹{result.salaryRecommendation.budgetImpact.toLocaleString("en-IN")}</span></span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Career & training */}
                  <div className="p-6 bg-white border border-slate-200 rounded-none shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                    <div className="space-y-2">
                      <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                        <GraduationCap className="w-4 h-4 text-blue-500" />
                        Targeted Technical Training Suggestions
                      </span>
                      <ul className="list-disc pl-4 space-y-1.5 text-slate-500 font-medium">
                        {result.trainingSuggestions.map((t, idx) => <li key={idx}>{t}</li>)}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">AI Career Path Roadmap Suggestion</span>
                      <p className="text-slate-500 leading-relaxed italic font-serif">" {result.careerPath} "</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!currentEmp && !loading && (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-none shadow-sm text-xs font-bold uppercase font-mono tracking-widest text-slate-400">
          Please choose an employee from the dropdown menu above to load their sandbox attributes and begin attrition analysis.
        </div>
      )}
    </div>
  );
}
