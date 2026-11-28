import React, { useState, useEffect } from "react";
import { 
  FolderCheck, 
  Plus, 
  Calendar, 
  AlertTriangle, 
  Check, 
  X, 
  UserPlus, 
  Award, 
  Sparkles,
  ClipboardList
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Task, Employee } from "../types";

export default function ManagerModule() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Leave Requests mock state for live UI interaction
  const [leaveRequests, setLeaveRequests] = useState([
    { id: "LR-01", name: "David Miller", department: "Engineering", type: "Annual Leave", dates: "July 12 - July 15", reason: "Family vacation", status: "Pending" },
    { id: "LR-02", name: "Sarah Connor", department: "Sales", type: "Sick Leave", dates: "July 10", reason: "Dental surgery", status: "Pending" }
  ]);

  // Add Task Modal & State
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium");

  // Promotion recommendation states
  const [promoEmpId, setPromoEmpId] = useState("");
  const [newDesignation, setNewDesignation] = useState("");
  const [promoReason, setPromoReason] = useState("");
  const [promoSuccessMessage, setPromoSuccessMessage] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const resTasks = await fetch("/api/tasks");
      const dataTasks = await resTasks.json();
      setTasks(dataTasks || []);

      const resEmps = await fetch("/api/employees?limit=100");
      const dataEmps = await resEmps.json();
      setEmployees(dataEmps.employees || []);
    } catch (err) {
      console.error("Error fetching manager module data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update Task Status
  const handleToggleTaskStatus = async (id: string, currentStatus: Task["status"]) => {
    const nextStatus: Task["status"] = currentStatus === "Completed" ? "In Progress" : "Completed";
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error("Error toggling task:", err);
    }
  };

  // Create Task
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle || !assignedTo || !dueDate) return;

    const selectedEmp = employees.find(e => e.id === assignedTo);
    const assignedToName = selectedEmp ? selectedEmp.name : "Unassigned";

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: taskTitle,
          assignedTo,
          assignedToName,
          dueDate,
          priority,
          status: "Pending"
        })
      });

      if (res.ok) {
        setTaskModalOpen(false);
        setTaskTitle("");
        setAssignedTo("");
        setDueDate("");
        setPriority("Medium");
        fetchData();
      }
    } catch (err) {
      console.error("Error creating task:", err);
    }
  };

  // Handle Leave approval action
  const handleLeaveAction = (id: string, action: "Approve" | "Reject") => {
    setLeaveRequests(prev => prev.map(lr => lr.id === id ? { ...lr, status: action === "Approve" ? "Approved" : "Rejected" } : lr));
  };

  // Submit Promotion Recommendation
  const handleRecommendPromotion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoEmpId || !newDesignation || !promoReason) return;

    const targetEmp = employees.find(e => e.id === promoEmpId);
    if (!targetEmp) return;

    try {
      const currentPromoHistory = targetEmp.promotionHistory || [];
      const updatedPromoHistory = [
        ...currentPromoHistory,
        {
          date: new Date().toISOString().split("T")[0],
          prevDesignation: targetEmp.designation,
          newDesignation: newDesignation,
          reason: promoReason
        }
      ];

      const res = await fetch(`/api/employees/${promoEmpId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          designation: newDesignation,
          promotionHistory: updatedPromoHistory,
          salary: Math.round(targetEmp.salary * 1.10)
        })
      });

      if (res.ok) {
        setPromoSuccessMessage(`Recommended and promoted ${targetEmp.name} to ${newDesignation} with 10% increment!`);
        setPromoEmpId("");
        setNewDesignation("");
        setPromoReason("");
        setTimeout(() => setPromoSuccessMessage(""), 5000);
        fetchData();
      }
    } catch (err) {
      console.error("Error recommending promotion:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-none h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* LEFT: Task list and Create Task */}
      <div className="lg:col-span-2 space-y-6">
        <div className="p-6 bg-white border border-slate-200 border-l-4 border-l-blue-600 rounded-none shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-slate-800" />
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Active Delegation Tasks</h4>
            </div>
            <button
              onClick={() => setTaskModalOpen(true)}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-none text-[10px] uppercase tracking-widest flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4 text-blue-400" />
              Add Task
            </button>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {tasks.length === 0 ? (
              <p className="p-4 text-center text-slate-400 italic font-mono uppercase tracking-widest text-[10px]">No delegated tasks active in current sprint.</p>
            ) : (
              tasks.map((task) => {
                const completed = task.status === "Completed";
                const priorityColors = {
                  Low: "bg-slate-50 text-slate-500 border-slate-200",
                  Medium: "bg-blue-50 text-blue-600 border-blue-200",
                  High: "bg-red-50 text-red-600 border-red-200"
                };
                return (
                  <div key={task.id} className="py-3.5 flex items-center justify-between hover:bg-slate-50/50 transition-all rounded-none px-2">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleToggleTaskStatus(task.id, task.status)}
                        className={`w-5 h-5 rounded-none border flex items-center justify-center transition-all ${
                          completed 
                            ? "bg-emerald-500 border-emerald-500 text-white" 
                            : "border-slate-300 hover:border-slate-800 bg-white"
                        }`}
                      >
                        {completed && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <div className="min-w-0">
                        <span className={`font-bold text-slate-800 block truncate ${completed ? "line-through text-slate-400" : ""}`}>
                          {task.title}
                        </span>
                        <div className="flex items-center gap-2 mt-1 flex-wrap text-[9px] uppercase tracking-wider text-slate-400 font-mono">
                          <span className="font-bold text-slate-500">To: {task.assignedToName}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Due: {task.dueDate}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className={`px-2.5 py-0.5 font-bold rounded-none border text-[9px] font-mono uppercase tracking-wider ${priorityColors[task.priority]}`}>
                      {task.priority}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Leave Requests Inbox */}
        <div className="p-6 bg-white border border-slate-200 border-l-4 border-l-teal-500 rounded-none shadow-sm space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-600" />
              Leave & Time-Off Approvals Inbox
            </h4>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {leaveRequests.every(lr => lr.status !== "Pending") ? (
              <p className="p-4 text-center text-slate-400 italic font-mono uppercase tracking-widest text-[10px]">No pending time-off requests to review.</p>
            ) : (
              leaveRequests.map((lr) => {
                if (lr.status !== "Pending") return null;
                return (
                  <div key={lr.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">{lr.name}</span>
                        <span className="text-[9px] px-2 py-0.5 bg-slate-100 text-slate-500 border border-slate-200 rounded-none font-bold uppercase tracking-wider font-mono">{lr.department}</span>
                      </div>
                      <p className="text-slate-600 font-medium">{lr.type}: <span className="font-bold text-slate-800 font-mono">{lr.dates}</span></p>
                      <p className="text-[11px] text-slate-400 italic font-serif">" Reason: {lr.reason} "</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleLeaveAction(lr.id, "Reject")}
                        className="p-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-none transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleLeaveAction(lr.id, "Approve")}
                        className="p-2 bg-teal-600 hover:bg-teal-700 text-white rounded-none transition-colors flex items-center gap-1 font-bold text-[10px] uppercase tracking-wider shadow-sm"
                      >
                        <Check className="w-4 h-4" />
                        Approve
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* RIGHT: Promotion Recommendations Form */}
      <div className="space-y-6">
        <div className="p-6 bg-white border border-slate-200 border-l-4 border-l-indigo-600 rounded-none shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Award className="w-5 h-5 text-indigo-600" />
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Submit Promotion & Reward</h4>
          </div>
          <p className="text-xs text-slate-500">Propose dynamic promotions or lateral transfers for outstanding contributors.</p>

          {promoSuccessMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-none text-xs font-bold font-mono uppercase tracking-wider">
              {promoSuccessMessage}
            </div>
          )}

          <form onSubmit={handleRecommendPromotion} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">Nominated Employee</label>
              <select
                value={promoEmpId}
                onChange={(e) => setPromoEmpId(e.target.value)}
                required
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800 text-slate-700 font-medium"
              >
                <option value="">Choose Nominee...</option>
                {employees.map(e => (
                  <option key={e.id} value={e.id}>{e.name} ({e.designation})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">Proposed New Designation</label>
              <input
                type="text"
                required
                placeholder="e.g. Senior Software Engineer"
                value={newDesignation}
                onChange={(e) => setNewDesignation(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800"
              />
            </div>

            <div>
              <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">Business Justification</label>
              <textarea
                rows={4}
                required
                placeholder="Describe key contributions, ownership values, or client delivery success justifications..."
                value={promoReason}
                onChange={(e) => setPromoReason(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-none flex items-center justify-center gap-1.5 shadow-md shadow-indigo-150 uppercase tracking-widest text-[10px]"
            >
              <Sparkles className="w-4 h-4 text-white" />
              Approve & Promote Employee
            </button>
          </form>
        </div>
      </div>

      {/* Add Task Modal overlay */}
      <AnimatePresence>
        {taskModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-white border border-slate-300 rounded-none shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-5 border-b border-slate-200 bg-slate-900 text-white flex justify-between items-center rounded-none">
                <h4 className="font-bold text-xs uppercase tracking-widest">Delegate Sprint Task</h4>
                <button onClick={() => setTaskModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="p-5 space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="e.g. Design retention summaries visual charts"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Assign To Employee</label>
                  <select
                    required
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800 text-slate-700 font-medium"
                  >
                    <option value="">Select Employee...</option>
                    {employees.map(e => (
                      <option key={e.id} value={e.id}>{e.name} ({e.department})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Due Date</label>
                    <input
                      type="date"
                      required
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Priority</label>
                    <select
                      value={priority}
                      onChange={(e: any) => setPriority(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800 text-slate-700 font-medium"
                    >
                      <option value="Low">Low Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="High">High Priority</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex justify-end gap-2 shrink-0">
                  <button type="button" onClick={() => setTaskModalOpen(false)} className="px-4 py-2 border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-[10px] font-bold uppercase tracking-widest rounded-none">Cancel</button>
                  <button type="submit" className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold uppercase tracking-widest rounded-none shadow-md shadow-blue-100">Delegate Task</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
