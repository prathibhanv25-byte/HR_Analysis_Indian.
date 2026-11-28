import React, { useState } from "react";
import { 
  Users, 
  LayoutDashboard, 
  Building2, 
  Brain, 
  BarChart3, 
  MessageSquareCode, 
  FolderCheck, 
  Bell, 
  LogOut, 
  History, 
  UserCircle2,
  Menu,
  X,
  Search,
  CheckCircle,
  AlertTriangle,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { User, SystemNotification } from "../types";

interface NavigationProps {
  currentTab: string;
  setTab: (tab: string) => void;
  currentUser: User | null;
  onLogout: () => void;
  notifications: SystemNotification[];
  markNotificationsAsRead: () => void;
}

export default function Navigation({ 
  currentTab, 
  setTab, 
  currentUser, 
  onLogout, 
  notifications, 
  markNotificationsAsRead 
}: NavigationProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [bellOpen, setBellOpen] = useState(false);

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "employees", label: "Employees", icon: Users },
    { id: "departments", label: "Departments", icon: Building2 },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "predict", label: "AI Prediction", icon: Brain },
    { id: "manager", label: "Manager Module", icon: FolderCheck },
    { id: "chatbot", label: "AI HR Assistant", icon: MessageSquareCode }
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <>
      {/* Sidebar Desktop */}
      <aside 
        className={`fixed top-0 left-0 z-40 h-screen transition-all duration-300 bg-slate-900 text-slate-100 border-r border-slate-800 flex flex-col ${
          sidebarOpen ? "w-64" : "w-20"
        }`}
      >
        {/* Brand Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="p-2 bg-blue-600 rounded-lg shrink-0">
              <Brain className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <span className="font-semibold text-lg tracking-tight bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent truncate">
                Workday AI Oracle
              </span>
            )}
          </div>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden md:block p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* User Badge */}
        {sidebarOpen && currentUser && (
          <div className="p-4 mx-3 my-4 bg-slate-800/50 border border-slate-800 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-400 font-bold border border-teal-500/30">
                {currentUser.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm text-slate-100 truncate">{currentUser.name}</p>
                <p className="text-xs text-slate-400 capitalize">{currentUser.role}</p>
              </div>
            </div>
          </div>
        )}

        {/* Menu Links */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-link-${item.id}`}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-4 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive 
                    ? "bg-blue-600 text-white" 
                    : "text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Signout Button */}
        <div className="p-3 border-t border-slate-800">
          <button
            onClick={onLogout}
            id="logout-btn"
            className="w-full flex items-center gap-4 px-3 py-3 text-slate-400 hover:bg-red-950/20 hover:text-red-400 rounded-lg text-sm font-medium transition-colors"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Header Container */}
      <header 
        className={`fixed top-0 right-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 transition-all duration-300 ${
          sidebarOpen ? "left-64" : "left-20"
        }`}
      >
        <div className="flex items-center gap-4">
          <button 
            className="md:hidden p-1 hover:bg-slate-100 rounded-lg text-slate-600"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu className="w-6 h-6" />
          </button>
          
          {/* Breadcrumb Title */}
          <div>
            <h1 className="font-semibold text-slate-800 text-lg capitalize flex items-center gap-2">
              <span>{currentTab === "predict" ? "AI Attrition Engine" : currentTab === "chatbot" ? "AI HR Chatbot" : currentTab}</span>
              <span className="text-xs font-normal text-slate-400">| MCA Project v1.0</span>
            </h1>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-4">
          {/* Global Search Bar */}
          <div className="relative hidden md:block w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-4 h-4 text-slate-400" />
            </span>
            <input 
              type="text" 
              placeholder="Global platform search..."
              className="w-full text-sm pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-800"
            />
          </div>

          {/* Notification Button */}
          <div className="relative">
            <button 
              id="notification-bell"
              onClick={() => {
                setBellOpen(!bellOpen);
                if (!bellOpen) markNotificationsAsRead();
              }}
              className="p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Drawer Popover */}
            <AnimatePresence>
              {bellOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-2 max-h-[400px] overflow-y-auto"
                >
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-800">System Notifications</span>
                    <button 
                      onClick={() => setBellOpen(false)}
                      className="text-slate-400 hover:text-slate-600 text-xs"
                    >
                      Close
                    </button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-xs text-slate-400">No recent notifications</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="p-3 hover:bg-slate-50 flex gap-3 transition-colors">
                          <div className="shrink-0 mt-0.5">
                            {n.type === "warning" && <AlertTriangle className="w-4 h-4 text-amber-500" />}
                            {n.type === "success" && <CheckCircle className="w-4 h-4 text-green-500" />}
                            {n.type === "danger" && <AlertTriangle className="w-4 h-4 text-red-500" />}
                            {n.type === "info" && <Info className="w-4 h-4 text-blue-500" />}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="h-6 w-px bg-slate-200"></div>

          {/* Profile Quick Display */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-600 hidden md:block">
              Sarah Jenkins (Admin)
            </span>
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-teal-500 text-white flex items-center justify-center font-bold text-sm">
              SJ
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
