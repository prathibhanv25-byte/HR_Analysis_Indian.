import React, { useState, useEffect } from "react";
import { 
  Building2, 
  Users, 
  CircleDollarSign, 
  TrendingUp, 
  Award, 
  Target, 
  FolderGit2,
  PieChart
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from "recharts";
import { motion } from "motion/react";
import { Department } from "../types";

export default function DepartmentModule() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/departments");
      const data = await res.json();
      setDepartments(data || []);
    } catch (err) {
      console.error("Error fetching departments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-none h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Prep Chart Comparison Data
  const comparisonData = departments.map(d => ({
    name: d.name,
    Salary: Math.round((d.averageSalary || 0) / 100000), // In Lakhs (₹L)
    Performance: (d.averagePerformance || 0) * 20 // scale to 100% for visual alignment
  }));

  return (
    <div className="space-y-6">
      {/* Department Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept, i) => {
          // Dynamic left border colors based on department attrition metric
          const attrition = dept.attritionRate || 0;
          const leftBorderColor = attrition > 12 ? "border-l-red-500" : attrition > 8 ? "border-l-amber-500" : "border-l-blue-600";

          return (
            <motion.div
              key={dept.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className={`bg-white border border-slate-200 border-l-4 ${leftBorderColor} rounded-none p-6 shadow-sm space-y-4`}
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-none text-slate-700">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">{dept.name}</h4>
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-mono block mt-0.5">Dir: {dept.headName}</span>
                  </div>
                </div>
                <span className="text-[9px] px-2.5 py-1 bg-slate-50 border border-slate-200 font-bold uppercase tracking-widest text-slate-500 rounded-none font-mono">
                  {dept.employeeCount} Members
                </span>
              </div>

              {/* Quick KPIs Grid */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-none">
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider mb-1">Average Salary</span>
                  <span className="font-bold text-slate-800 font-mono">₹{(dept.averageSalary || 0).toLocaleString("en-IN")}</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-none">
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider mb-1">Performance</span>
                  <span className="font-bold text-teal-600 font-mono">★ {dept.averagePerformance}/5</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-none">
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider mb-1">Attrition Rate</span>
                  <span className="font-bold text-red-600 font-mono">{dept.attritionRate}%</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-none">
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider mb-1">Budget Scale</span>
                  <span className="font-bold text-slate-800 font-mono">₹{Math.round((dept.budget || 0) / 100000)}L</span>
                </div>
              </div>

              {/* Business Goals */}
              <div className="space-y-2 pt-2">
                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-slate-400" />
                  Performance Goals
                </span>
                <ul className="text-xs space-y-1.5 text-slate-600 pl-4 list-disc font-sans">
                  {dept.goals.map((g, idx) => (
                    <li key={idx} className="leading-relaxed text-slate-500">{g}</li>
                  ))}
                </ul>
              </div>

              {/* Active Projects */}
              <div className="space-y-2 pt-2">
                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                  <FolderGit2 className="w-3.5 h-3.5 text-slate-400" />
                  Active Pipelines
                </span>
                <div className="flex flex-wrap gap-1">
                  {dept.projects.map((p, idx) => (
                    <span key={idx} className="px-2 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-none text-[9px] font-mono font-bold uppercase tracking-wider">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Comparison Plot Analytics */}
      <div className="p-6 bg-white border border-slate-200 rounded-none shadow-sm space-y-4">
        <div className="pb-2 border-b border-slate-100">
          <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Salary vs Performance Comparative Matrix</h4>
          <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider mt-0.5">Average Base Salary (₹L) paired with Performance rating scaled to percentage</p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", fontFamily: "monospace" }} />
              <Bar dataKey="Salary" name="Avg Salary (₹L)" fill="#10B981" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Performance" name="Avg Performance Score (x20%)" fill="#3B82F6" radius={[0, 0, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
