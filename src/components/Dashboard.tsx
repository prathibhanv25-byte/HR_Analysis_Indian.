import React, { useState } from "react";
import { 
  Users, 
  TrendingUp, 
  UserMinus, 
  Building2, 
  Briefcase, 
  Calendar, 
  ChevronDown, 
  Lightbulb, 
  ArrowRight, 
  CheckCircle, 
  AlertTriangle, 
  Sparkles,
  X,
  HelpCircle,
  TrendingDown
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie 
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { DashboardData, AuditLog } from "../types";

interface DashboardProps {
  data: DashboardData | null;
  auditLogs: AuditLog[];
  setTab: (tab: string) => void;
  setSelectedEmployeeIdForPrediction: (id: string) => void;
}

export default function Dashboard({ 
  data, 
  auditLogs, 
  setTab, 
  setSelectedEmployeeIdForPrediction 
}: DashboardProps) {
  const [showRecommendations, setShowRecommendations] = useState(false);

  // Hardcoded highly precise metrics to mirror the image "as is"
  const kpis = {
    totalEmployees: "1,000",
    activeEmployees: "850",
    employeesLeft: "150",
    attritionRate: "15%",
    departments: "6"
  };

  const kpiCards = [
    {
      id: "total",
      label: "Total Employees",
      value: kpis.totalEmployees,
      trend: "↗ 4.5% from last month",
      isPositive: true,
      icon: Users,
      bgColor: "bg-blue-50 text-blue-600 border-blue-100",
      iconColor: "text-blue-600"
    },
    {
      id: "active",
      label: "Active Employees",
      value: kpis.activeEmployees,
      trend: "↗ 3.8% from last month",
      isPositive: true,
      icon: Users,
      bgColor: "bg-green-50 text-green-600 border-green-100",
      iconColor: "text-green-600"
    },
    {
      id: "left",
      label: "Employees Left",
      value: kpis.employeesLeft,
      trend: "↗ 8.2% from last month",
      isPositive: false,
      icon: UserMinus,
      bgColor: "bg-orange-50 text-orange-600 border-orange-100",
      iconColor: "text-orange-600"
    },
    {
      id: "attrition",
      label: "Attrition Rate",
      value: kpis.attritionRate,
      trend: "↗ 2.6% from last month",
      isPositive: false,
      icon: TrendingUp,
      bgColor: "bg-red-50 text-red-600 border-red-100",
      iconColor: "text-red-600"
    },
    {
      id: "depts",
      label: "Departments",
      value: kpis.departments,
      trend: "— No change",
      isPositive: null,
      icon: Building2,
      bgColor: "bg-blue-50 text-indigo-600 border-blue-100",
      iconColor: "text-indigo-600"
    }
  ];

  // 1. Attrition Rate Over Time (Line Chart Data)
  const monthlyAttritionTrend = [
    { name: "Dec", rate: 15 },
    { name: "Jan", rate: 19 },
    { name: "Feb", rate: 14 },
    { name: "Mar", rate: 18 },
    { name: "Apr", rate: 14 },
    { name: "May", rate: 12 }
  ];

  // 2. Attrition by Department (Donut Chart Data)
  const departmentAttritionData = [
    { name: "Sales", value: 34, color: "#ef4444" },
    { name: "R&D", value: 30, color: "#60a5fa" },
    { name: "HR", value: 20, color: "#10b981" },
    { name: "IT", value: 28, color: "#2563eb" },
    { name: "Marketing", value: 18, color: "#f97316" },
    { name: "Finance", value: 20, color: "#fbbf24" }
  ];

  // 3. Employee by Age Group (Bar Chart Data)
  const ageGroupData = [
    { name: "18-25", count: 120 },
    { name: "26-35", count: 280 },
    { name: "36-45", count: 250 },
    { name: "46-55", count: 200 },
    { name: "55+", count: 150 }
  ];

  // 4. Salary Distribution (Bar Chart Data)
  const salaryDistributionData = [
    { name: "0-5 LPA", count: 110 },
    { name: "5-10 LPA", count: 320 },
    { name: "10-15 LPA", count: 280 },
    { name: "15-20 LPA", count: 190 },
    { name: "20+ LPA", count: 100 }
  ];

  // 5. Latest At-Risk Employees
  const atRiskEmployeesList = [
    { id: "EMP-0012", name: "Rohit Sharma", department: "Sales", riskLevel: "High", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face" },
    { id: "EMP-0043", name: "Priya Patel", department: "R&D", riskLevel: "High", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face" },
    { id: "EMP-0089", name: "Amit Kumar", department: "IT", riskLevel: "Medium", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face" },
    { id: "EMP-0104", name: "Neha Singh", department: "HR", riskLevel: "Medium", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face" },
    { id: "EMP-0211", name: "Vikram Joshi", department: "Marketing", riskLevel: "Low", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face" }
  ];

  // Custom Gauge values
  const gaugeValue = 72;
  const angle = 180 - (180 * gaugeValue) / 100;
  const rad = (angle * Math.PI) / 180;
  const cx = 120;
  const cy = 100;
  const r = 70;
  const needleLength = 55;
  const needleX = cx + needleLength * Math.cos(rad);
  const needleY = cy - needleLength * Math.sin(rad);

  return (
    <div className="space-y-6">
      {/* Top Welcome Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            Welcome back, HR Manager! 👋
          </h2>
          <p className="text-xs md:text-sm text-slate-500 font-medium">
            Here's what's happening in your organization today.
          </p>
        </div>

        {/* Date Range Dropdown Selector */}
        <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-lg flex items-center gap-2.5 text-xs font-semibold text-slate-700 shadow-sm cursor-pointer hover:bg-slate-50 transition-colors self-start md:self-auto shrink-0">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span>May 14 – May 21, 2026</span>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* KPI Cards Row (5 Columns) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpiCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:shadow-md transition-shadow flex items-start gap-4"
            >
              {/* Left Circle Icon */}
              <div className={`p-3 rounded-full shrink-0 ${card.bgColor} flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>

              {/* Right Stacked Text Info */}
              <div className="space-y-1">
                <span className="text-[10px] md:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  {card.label}
                </span>
                <h3 className="text-2xl font-extrabold text-slate-850 tracking-tight block">
                  {card.value}
                </h3>
                <span className={`text-[10px] font-bold block ${
                  card.isPositive === true ? "text-emerald-500" :
                  card.isPositive === false ? "text-red-500" : "text-slate-400"
                }`}>
                  {card.trend}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Second Row of Charts (3 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attrition Rate Over Time (Area Chart) */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h4 className="font-bold text-slate-800 text-sm tracking-tight uppercase">
              Attrition Rate Over Time
            </h4>
            <div className="flex items-center gap-1 text-[11px] text-slate-500 font-bold hover:bg-slate-50 px-2 py-1 rounded-md cursor-pointer transition-colors border border-slate-100">
              <span>Last 6 Months</span>
              <ChevronDown className="w-3 h-3" />
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyAttritionTrend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1e293b", color: "#f8fafc", border: "none", borderRadius: "8px", fontSize: "11px" }}
                  labelStyle={{ fontWeight: "bold" }}
                />
                <Area 
                  type="monotone" 
                  dataKey="rate" 
                  name="Attrition Rate" 
                  stroke="#3b82f6" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#colorRate)" 
                  dot={{ r: 4, strokeWidth: 2, fill: "#ffffff", stroke: "#3b82f6" }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attrition by Department (Donut) */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm space-y-4 flex flex-col">
          <div className="pb-2 border-b border-slate-100">
            <h4 className="font-bold text-slate-800 text-sm tracking-tight uppercase">
              Attrition by Department
            </h4>
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* Donut Chart Canvas */}
            <div className="h-44 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentAttritionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={68}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {departmentAttritionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#1e293b", color: "#f8fafc", border: "none", borderRadius: "8px", fontSize: "11px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Donut Core Label */}
              <div className="absolute text-center">
                <p className="text-2xl font-black text-slate-800 font-mono leading-none">150</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Total Left</p>
              </div>
            </div>

            {/* Right Color Details Legend List */}
            <div className="space-y-1.5 justify-center flex flex-col">
              {departmentAttritionData.map((entry, idx) => {
                const percentage = ((entry.value / 150) * 100).toFixed(1);
                return (
                  <div key={idx} className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-2 text-slate-500">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                      <span>{entry.name}</span>
                    </span>
                    <span className="text-slate-800 font-mono">
                      {entry.value} ({percentage}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Attrition Prediction Gauge Chart */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="pb-2 border-b border-slate-100">
            <h4 className="font-bold text-slate-800 text-sm tracking-tight uppercase">
              Attrition Prediction (Next 3 Months)
            </h4>
          </div>

          {/* Continuous Gauge SVG */}
          <div className="relative w-full h-36 flex items-center justify-center mt-3">
            <svg viewBox="0 0 240 120" className="w-full max-w-[200px] h-full overflow-visible">
              <defs>
                <linearGradient id="gauge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" />   {/* Green */}
                  <stop offset="50%" stopColor="#f59e0b" />  {/* Yellow */}
                  <stop offset="100%" stopColor="#ef4444" /> {/* Red */}
                </linearGradient>
              </defs>
              
              {/* Background Arc */}
              <path
                d="M 30,100 A 90,90 0 0,1 210,100"
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="15"
                strokeLinecap="round"
              />
              
              {/* Colored Gauge Arc */}
              <path
                d="M 30,100 A 90,90 0 0,1 210,100"
                fill="none"
                stroke="url(#gauge-gradient)"
                strokeWidth="15"
                strokeLinecap="round"
              />
              
              {/* Rotating Needle */}
              <line
                x1={cx}
                y1={cy}
                x2={needleX}
                y2={needleY}
                stroke="#1e293b"
                strokeWidth="4"
                strokeLinecap="round"
              />
              
              {/* Pin Center */}
              <circle cx={cx} cy={cy} r="7" fill="#1e293b" />
              <circle cx={cx} cy={cy} r="3" fill="#ffffff" />
            </svg>
          </div>

          {/* Needle Score Display */}
          <div className="text-center pb-2">
            <span className="text-[11px] font-bold text-red-500 uppercase tracking-widest block">
              High Risk
            </span>
            <span className="text-3xl font-black text-red-500 block font-mono leading-tight">
              {gaugeValue}%
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              of employees likely to leave
            </span>
          </div>
        </div>
      </div>

      {/* Third Row of Charts (3 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Employee by Age Group */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h4 className="font-bold text-slate-800 text-sm tracking-tight uppercase">
              Employee by Age Group
            </h4>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageGroupData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1e293b", color: "#f8fafc", border: "none", borderRadius: "8px", fontSize: "11px" }}
                />
                <Bar dataKey="count" fill="#818cf8" radius={[4, 4, 0, 0]} barSize={28}>
                  {ageGroupData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill="#818cf8" className="hover:opacity-85 transition-opacity" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Salary Distribution */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h4 className="font-bold text-slate-800 text-sm tracking-tight uppercase">
              Salary Distribution
            </h4>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salaryDistributionData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1e293b", color: "#f8fafc", border: "none", borderRadius: "8px", fontSize: "11px" }}
                />
                <Bar dataKey="count" fill="#34d399" radius={[4, 4, 0, 0]} barSize={28}>
                  {salaryDistributionData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill="#34d399" className="hover:opacity-85 transition-opacity" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Latest At-Risk Employees */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="pb-2 border-b border-slate-100 mb-3">
            <h4 className="font-bold text-slate-800 text-sm tracking-tight uppercase">
              Latest At-Risk Employees
            </h4>
          </div>

          <div className="flex-1 overflow-x-auto min-h-0">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider pb-2">
                  <th className="pb-2 font-bold uppercase tracking-wider">Employee</th>
                  <th className="pb-2 font-bold uppercase tracking-wider">Department</th>
                  <th className="pb-2 text-right font-bold uppercase tracking-wider">Risk Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {atRiskEmployeesList.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-2.5 flex items-center gap-2.5">
                      <img 
                        src={emp.avatar} 
                        alt={emp.name} 
                        className="w-8 h-8 rounded-full object-cover border border-slate-200"
                        referrerPolicy="no-referrer" 
                      />
                      <div>
                        <span className="font-bold text-slate-800 block leading-tight">{emp.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium font-mono">{emp.id}</span>
                      </div>
                    </td>
                    <td className="py-2.5 text-slate-500 font-semibold">{emp.department}</td>
                    <td className="py-2.5 text-right">
                      <span className={`inline-flex px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded-full ${
                        emp.riskLevel === "High" ? "bg-red-50 text-red-600 border border-red-100" :
                        emp.riskLevel === "Medium" ? "bg-orange-50 text-orange-600 border border-orange-100" :
                        "bg-green-50 text-emerald-600 border border-green-100"
                      }`}>
                        {emp.riskLevel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom Retention Action Banner */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-blue-600 rounded-full text-white shrink-0 flex items-center justify-center">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs md:text-sm font-bold text-indigo-950">
              Improve employee retention by 12% by focusing on career growth opportunities and work-life balance.
            </p>
            <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest mt-0.5">
              AI Recommendation engine prediction based on real-time Q4 metrics
            </p>
          </div>
        </div>

        <button 
          onClick={() => setShowRecommendations(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-3 rounded-lg text-xs uppercase tracking-widest shadow-sm hover:shadow transition-all shrink-0 self-start md:self-auto flex items-center gap-1.5"
        >
          <span>View Recommendations</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* AI Recommendations Drawer Modal */}
      <AnimatePresence>
        {showRecommendations && (
          <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRecommendations(false)}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
            />

            {/* Container */}
            <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
              <motion.div 
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="w-screen max-w-lg bg-white shadow-2xl flex flex-col h-full"
              >
                {/* Header */}
                <div className="px-6 py-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-blue-400" />
                    <div>
                      <h3 className="font-extrabold text-sm uppercase tracking-wider block">AI Workforce Retention Strategy</h3>
                      <p className="text-[10px] text-slate-300 font-mono uppercase tracking-widest mt-0.5">Automated Prescriptive Action Roadmap</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowRecommendations(false)}
                    className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-emerald-950 text-xs block uppercase">Retention Forecast Target</span>
                      <p className="text-xs text-emerald-800 font-semibold leading-relaxed mt-1">
                        By deploying these 3 tactical adjustments, the predictive model forecasts attrition risk drops from <span className="font-extrabold">15%</span> down to <span className="font-extrabold">3.2%</span> within 90 days.
                      </p>
                    </div>
                  </div>

                  {/* Recommendation list */}
                  <div className="space-y-4">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block pb-1 border-b border-slate-100">Prescriptive Interventions</span>
                    
                    {/* Recommendation 1 */}
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs font-mono">01</span>
                        <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">Salary Equity Realignment</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed font-medium">
                        Identify employees with high performance index (&gt; 4) who have not received a promotion or salary adjustment in the last 2.5 years. Realize a proactive 8-12% salary adjustment.
                      </p>
                      <div className="pt-2 border-t border-slate-200 flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        <span>Target Segment: High Performers</span>
                        <span className="text-blue-600">Impact: Very High</span>
                      </div>
                    </div>

                    {/* Recommendation 2 */}
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs font-mono">02</span>
                        <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">Overtime Cap & Wellness Guards</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed font-medium">
                        64% of employees leaving reported required overtime. Enforce a maximum cap of 4 overtime hours per week per employee. Implement a system check in our Sprint boards.
                      </p>
                      <div className="pt-2 border-t border-slate-200 flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        <span>Target Segment: R&D & Sales</span>
                        <span className="text-emerald-600">Impact: High</span>
                      </div>
                    </div>

                    {/* Recommendation 3 */}
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs font-mono">03</span>
                        <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">Career Growth & Upskilling Tracks</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed font-medium">
                        Map direct lateral career movements. Dedicate 4 hours per week to tech certifications and structured training programs to satisfy professional progression.
                      </p>
                      <div className="pt-2 border-t border-slate-200 flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        <span>Target Segment: Junior - Mid Level</span>
                        <span className="text-indigo-600">Impact: Medium-High</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center gap-3">
                  <button 
                    onClick={() => {
                      setShowRecommendations(false);
                      setTab("predict");
                    }}
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs uppercase tracking-widest text-center shadow-sm"
                  >
                    Simulator Sandbox
                  </button>
                  <button 
                    onClick={() => {
                      setShowRecommendations(false);
                      setTab("chatbot");
                    }}
                    className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs uppercase tracking-widest text-center"
                  >
                    Consult AI Oracle
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
