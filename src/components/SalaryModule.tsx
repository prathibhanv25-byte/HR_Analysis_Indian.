import React, { useState, useEffect } from "react";
import { 
  Coins, 
  TrendingUp, 
  Building2, 
  Calculator, 
  HelpCircle, 
  ArrowUpRight, 
  PiggyBank, 
  IndianRupee 
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Cell 
} from "recharts";
import { motion } from "motion/react";

interface SalaryStat {
  department: string;
  averageSalary: number;
  headcount: number;
  payrollBudget: number;
}

export default function SalaryModule() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<SalaryStat[]>([]);
  const [selectedDept, setSelectedDept] = useState("All");
  
  // Simulation States
  const [simulateRaise, setSimulateRaise] = useState(8); // 8% average raise

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/departments");
        const data = await res.json();
        
        // Hydrate salary analytics statistics
        const formatted = data.map((d: any) => ({
          department: d.name,
          averageSalary: d.averageSalary || 65000,
          headcount: d.employeeCount || 12,
          payrollBudget: (d.averageSalary || 65000) * (d.employeeCount || 12)
        }));
        setStats(formatted);
      } catch (err) {
        console.error("Error loading salary stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Filtered statistics
  const filteredStats = selectedDept === "All" 
    ? stats 
    : stats.filter(s => s.department === selectedDept);

  // Totals calculations
  const totalPayroll = stats.reduce((sum, s) => sum + s.payrollBudget, 0);
  const overallAvgSalary = stats.length > 0 
    ? Math.round(stats.reduce((sum, s) => sum + s.averageSalary, 0) / stats.length)
    : 0;
  const totalEmployeesCount = stats.reduce((sum, s) => sum + s.headcount, 0);

  // Simulated metrics
  const simulatedBudgetIncrease = Math.round(totalPayroll * (simulateRaise / 100));
  const newTotalPayroll = totalPayroll + simulatedBudgetIncrease;
  const newAvgSalary = Math.round(overallAvgSalary * (1 + simulateRaise / 100));

  return (
    <div className="space-y-6">
      {/* Module Header Banner */}
      <div className="p-6 bg-slate-900 text-white rounded-xl border-l-4 border-l-blue-600 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="font-bold text-xs uppercase tracking-widest flex items-center gap-2">
            <Coins className="w-5 h-5 text-blue-400" />
            Corporate Compensation & Salary Analysis
          </h4>
          <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">
            Review department average salaries, total payroll budgeting, and simulate compensation adjustments
          </p>
        </div>
        
        {/* Department filter selector */}
        <div className="shrink-0">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="text-xs px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white font-bold uppercase tracking-wider focus:outline-none"
          >
            <option value="All">All Departments</option>
            {stats.map(s => (
              <option key={s.department} value={s.department}>{s.department}</option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Stats Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Payroll Cost</span>
            <h3 className="text-2xl font-black text-slate-800 font-mono">₹{totalPayroll.toLocaleString("en-IN")}</h3>
            <span className="text-[10px] text-slate-400 block mt-0.5">Annualized budget allocations</span>
          </div>
        </div>

        <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-full">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Average Employee Salary</span>
            <h3 className="text-2xl font-black text-slate-800 font-mono">₹{overallAvgSalary.toLocaleString("en-IN")}/yr</h3>
            <span className="text-[10px] text-emerald-500 font-bold block mt-0.5">+4.2% market-rate change</span>
          </div>
        </div>

        <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-full">
            <PiggyBank className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Average Retention Rate</span>
            <h3 className="text-2xl font-black text-slate-800 font-mono">85%</h3>
            <span className="text-[10px] text-indigo-500 font-bold block mt-0.5">Target score 88% by Q4</span>
          </div>
        </div>
      </div>

      {/* Grid: Bar Charts & Simulation Slider */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Columns: Average salary chart */}
        <div className="lg:col-span-2 bg-white p-5 border border-slate-200 rounded-xl shadow-sm space-y-4">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block pb-2 border-b border-slate-100">
            Average Salary by Department
          </span>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="department" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1e293b", color: "#f8fafc", border: "none", borderRadius: "8px", fontSize: "11px" }}
                />
                <Bar dataKey="averageSalary" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={32}>
                  {filteredStats.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={idx % 2 === 0 ? "#3b82f6" : "#60a5fa"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: Compensation Simulator */}
        <div className="bg-white p-5 border border-slate-200 border-l-4 border-l-blue-600 rounded-xl shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <Calculator className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Salary Raise Simulator</span>
            </div>
            
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Drag the slider below to simulate an organization-wide average salary raise. View real-time payroll impact and calculated average stats instantly.
            </p>

            {/* Slider */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between font-bold text-[10px] text-slate-500 uppercase tracking-wider">
                <span>Simulated Salary Increment</span>
                <span className="text-blue-600 font-mono text-xs">{simulateRaise}% raise</span>
              </div>
              <input
                type="range"
                min="1"
                max="25"
                step="0.5"
                value={simulateRaise}
                onChange={(e) => setSimulateRaise(Number(e.target.value))}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                <span>1% (Minimal)</span>
                <span>25% (High Raise)</span>
              </div>
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg space-y-3 mt-4">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-500">New Avg. Employee Salary</span>
              <span className="text-slate-800 font-mono font-bold">₹{newAvgSalary.toLocaleString("en-IN")}/yr</span>
            </div>
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-500">Simulated Budget Impact</span>
              <span className="text-red-500 font-mono font-bold">+₹{simulatedBudgetIncrease.toLocaleString("en-IN")}/yr</span>
            </div>
            <div className="flex justify-between text-xs font-semibold pt-2 border-t border-slate-200">
              <span className="text-slate-700 font-bold">Total Annual Payroll</span>
              <span className="text-slate-800 font-mono font-extrabold">₹{newTotalPayroll.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
