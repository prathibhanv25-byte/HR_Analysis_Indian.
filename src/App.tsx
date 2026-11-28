import React, { useState, useEffect } from "react";
import { 
  Building2, 
  Users, 
  TrendingUp, 
  Briefcase, 
  Award, 
  Heart, 
  Brain, 
  MessageSquareCode, 
  Bell, 
  Settings, 
  LogOut, 
  LineChart, 
  Search,
  Activity,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Coins,
  Shield,
  Menu,
  ChevronDown,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import Dashboard from "./components/Dashboard";
import EmployeeModule from "./components/EmployeeModule";
import DepartmentModule from "./components/DepartmentModule";
import ManagerModule from "./components/ManagerModule";
import AnalyticsModule from "./components/AnalyticsModule";
import PredictorModule from "./components/PredictorModule";
import ChatbotModule from "./components/ChatbotModule";
import SalaryModule from "./components/SalaryModule";
import SettingsModule from "./components/SettingsModule";
import UsersModule from "./components/UsersModule";

import { DashboardData, AuditLog } from "./types";

export default function App() {
  const [tab, setTab] = useState<string>("dashboard");
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [selectedEmployeeIdForPrediction, setSelectedEmployeeIdForPrediction] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [alerts, setAlerts] = useState<string[]>([
    "ML Engine detected High Attrition risk for Rohit Sharma",
    "Upcoming work anniversary: Priya Patel on June 18"
  ]);
  const [showAlertsDropdown, setShowAlertsDropdown] = useState<boolean>(false);

  // Fetch Core dashboard analytics
  const fetchDashboardStats = async () => {
    try {
      const res = await fetch("/api/analytics/dashboard");
      const data = await res.json();
      setDashboardData(data);

      const resLogs = await fetch("/api/audits");
      const logs = await resLogs.json();
      setAuditLogs(logs || []);
    } catch (err) {
      console.error("Error fetching dashboard statistics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, [tab]);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LineChart },
    { id: "directory", label: "Employees", icon: Users },
    { id: "analytics", label: "Analytics", icon: Activity },
    { id: "predict", label: "Predictions", icon: Brain },
    { id: "departments", label: "Departments", icon: Building2 },
    { id: "manager", label: "Performance", icon: Briefcase },
    { id: "salary", label: "Salary Analysis", icon: Coins },
    { id: "chatbot", label: "Reports", icon: MessageSquareCode },
    { id: "settings", label: "Settings", icon: Settings },
    { id: "users", label: "Users", icon: Shield }
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-slate-950 text-white flex flex-col justify-between border-r border-slate-900 shrink-0">
        <div className="flex-1 flex flex-col min-h-0">
          {/* Brand Logo Header */}
          <div className="p-5 border-b border-slate-900 flex items-center gap-3 shrink-0">
            {/* Elegant Custom Vector Logo (Bar Chart + pulse line) */}
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
              <rect x="3" y="14" width="2.5" height="6" rx="0.5" fill="#3b82f6" />
              <rect x="7.5" y="10" width="2.5" height="10" rx="0.5" fill="#60a5fa" />
              <rect x="12" y="5" width="2.5" height="15" rx="0.5" fill="#93c5fd" />
              <rect x="16.5" y="8" width="2.5" height="12" rx="0.5" fill="#2563eb" />
              <path d="M2 13L6 11L10 14L15 7L20 12L22 10" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <h1 className="text-white font-extrabold text-base tracking-tight leading-tight">HR Pulse</h1>
              <span className="text-[9px] text-blue-400 font-mono tracking-widest uppercase block mt-0.5 font-bold">Attrition System</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  id={`nav-tab-${item.id}`}
                  className={`w-full flex items-center gap-3.5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all rounded-lg ${
                    isActive 
                      ? "bg-blue-600 text-white shadow-sm" 
                      : "text-slate-400 hover:text-white hover:bg-slate-900/60"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Action Card */}
        <div className="p-4 border-t border-slate-900 shrink-0 bg-slate-950/60">
          <div className="bg-slate-900/60 border border-slate-900/80 p-4 rounded-xl space-y-3.5">
            <div className="flex gap-2.5">
              <Sparkles className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <span className="text-[11px] font-bold text-slate-300 leading-snug">
                Data-driven decisions for a better workforce.
              </span>
            </div>
            <button 
              onClick={() => setTab("chatbot")}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-[10px] uppercase tracking-widest text-center transition-colors shadow-sm"
            >
              View Reports
            </button>
          </div>

          {/* Logout Indicator at Bottom */}
          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to log out?")) {
                alert("Logged out successfully");
              }
            }}
            className="w-full flex items-center gap-3 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-red-400 mt-4 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN VIEWPORT FRAME */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
        {/* HEADER BAR */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <h1 className="text-sm font-black text-slate-800 uppercase tracking-widest font-sans">
              {tab === "dashboard" ? "Dashboard" : 
               tab === "directory" ? "Employees Directory" : 
               tab === "departments" ? "Department Insights" : 
               tab === "manager" ? "Performance Board" : 
               tab === "analytics" ? "Workforce Analytics" : 
               tab === "predict" ? "AI Attrition Simulator" : 
               tab === "salary" ? "Salary Analytics" :
               tab === "settings" ? "Core Settings" :
               tab === "users" ? "Auditors & Users" :
               "HR Assistant Oracle"}
            </h1>
            <div className="h-4 w-px bg-slate-200 hidden md:block"></div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono hidden md:inline">SYSTEM CORE / Q4 COMPLIANT</span>
          </div>

          {/* Right quick tools */}
          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center bg-slate-100/80 rounded-lg px-3 py-1 border border-slate-200">
              <span className="text-[9px] uppercase font-black text-slate-400 mr-2">SEARCH COMMAND:</span>
              <span className="text-[10px] font-mono text-slate-600 font-bold tracking-widest">⌘ + K</span>
            </div>

            <div className="flex items-center gap-4">
              {/* Database status */}
              <div className="hidden md:flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
                MYSQL ACTIVE
              </div>

              {/* Notification alert bell */}
              <div className="relative">
                <button 
                  onClick={() => setShowAlertsDropdown(!showAlertsDropdown)}
                  className="w-9 h-9 hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-500 hover:text-slate-800 transition-colors flex items-center justify-center relative"
                >
                  <Bell className="w-4 h-4" />
                  {alerts.length > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>

                <AnimatePresence>
                  {showAlertsDropdown && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-4 space-y-3"
                    >
                      <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                        <span className="text-[10px] font-extrabold text-slate-700 uppercase tracking-widest">Notifications ({alerts.length})</span>
                        <button 
                          onClick={() => setAlerts([])} 
                          className="text-[10px] text-blue-600 font-bold uppercase hover:underline"
                        >
                          Dismiss All
                        </button>
                      </div>
                      <div className="space-y-2">
                        {alerts.length === 0 ? (
                          <p className="text-xs text-slate-400 italic text-center py-2">No active notifications</p>
                        ) : (
                          alerts.map((alert, index) => (
                            <div key={index} className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg text-[10px] text-slate-600 leading-normal font-bold uppercase tracking-wider">
                              {alert}
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="h-6 w-px bg-slate-200 hidden md:block"></div>

              {/* Profile dropdown header avatar */}
              <div className="flex items-center gap-2.5 cursor-pointer hover:opacity-85 transition-opacity">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white flex items-center justify-center font-bold text-xs">
                  SJ
                </div>
                <div className="hidden md:flex flex-col text-left">
                  <span className="text-xs font-bold text-slate-800 leading-none">Sarah Jenkins</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase mt-1 leading-none">HR Manager</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
              </div>
            </div>
          </div>
        </header>
 
        {/* COMPONENT TAB CONTAINER */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              {tab === "dashboard" && (
                <Dashboard 
                  data={dashboardData} 
                  auditLogs={auditLogs}
                  setTab={setTab}
                  setSelectedEmployeeIdForPrediction={setSelectedEmployeeIdForPrediction}
                />
              )}

              {tab === "directory" && (
                <EmployeeModule 
                  setTab={setTab}
                  setSelectedEmployeeIdForPrediction={setSelectedEmployeeIdForPrediction}
                />
              )}

              {tab === "departments" && (
                <DepartmentModule />
              )}

              {tab === "manager" && (
                <ManagerModule />
              )}

              {tab === "analytics" && (
                <AnalyticsModule />
              )}

              {tab === "predict" && (
                <PredictorModule 
                  selectedEmployeeId={selectedEmployeeIdForPrediction}
                  setSelectedEmployeeId={setSelectedEmployeeIdForPrediction}
                />
              )}

              {tab === "chatbot" && (
                <ChatbotModule />
              )}

              {tab === "salary" && (
                <SalaryModule />
              )}

              {tab === "settings" && (
                <SettingsModule />
              )}

              {tab === "users" && (
                <UsersModule />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Branding */}
        <footer className="h-10 bg-white border-t border-slate-200 px-8 flex items-center justify-between text-[10px] font-bold text-slate-400 tracking-widest shrink-0">
          <div className="flex gap-6 uppercase">
            <span>V. 2.50 PRO-ENT</span>
            <span>ML CORE: LYNX-9</span>
            <span>DB: PRISMA / MYSQL CLUSTER</span>
          </div>
          <div className="text-blue-600 font-mono">
            SYSTEM STATUS: NOMINAL (0.012ms LATENCY)
          </div>
        </footer>
      </main>
    </div>
  );
}
