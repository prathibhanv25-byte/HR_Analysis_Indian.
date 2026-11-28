import React, { useState, useEffect } from "react";
import { 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Download, 
  Upload, 
  X, 
  Check, 
  FileText, 
  MapPin, 
  Mail, 
  Phone, 
  Briefcase, 
  GraduationCap, 
  Trash2, 
  Edit, 
  Brain,
  History,
  Coins,
  FileCheck2,
  SlidersHorizontal,
  FileDown
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Employee } from "../types";

interface EmployeeModuleProps {
  setTab: (tab: string) => void;
  setSelectedEmployeeIdForPrediction: (id: string) => void;
}

export default function EmployeeModule({ 
  setTab, 
  setSelectedEmployeeIdForPrediction 
}: EmployeeModuleProps) {
  // Filters & State
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [riskFilter, setRiskFilter] = useState("");
  const [perfFilter, setPerfFilter] = useState("");
  
  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Selected Employee Drawer
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [detailTab, setDetailTab] = useState<"info" | "performance" | "compensation" | "promotion" | "documents">("info");

  // CRUD Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editEmp, setEditEmp] = useState<Employee | null>(null);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkCsvText, setBulkCsvText] = useState("");

  // Add Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    gender: "Male" as "Male" | "Female" | "Non-Binary",
    bloodGroup: "O+",
    joiningDate: new Date().toISOString().split("T")[0],
    department: "Engineering",
    designation: "Software Engineer",
    salary: "75000",
    bonus: "5000",
    performanceScore: "3",
    satisfactionScore: "4",
    workLifeBalance: "4",
    distanceFromHome: "5",
    overTime: "No" as "Yes" | "No",
    skills: "React, TypeScript"
  });

  // Fetch employees
  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        search,
        department: deptFilter,
        status: statusFilter,
        riskLevel: riskFilter,
        performanceScore: perfFilter
      }).toString();

      const res = await fetch(`/api/employees?${query}`);
      const data = await res.json();
      
      setEmployees(data.employees || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error("Error fetching employees:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [page, limit, search, deptFilter, statusFilter, riskFilter, perfFilter]);

  // Handle Input Changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Submit Add Employee
  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        salary: Number(formData.salary),
        bonus: Number(formData.bonus),
        performanceScore: Number(formData.performanceScore),
        satisfactionScore: Number(formData.satisfactionScore),
        workLifeBalance: Number(formData.workLifeBalance),
        distanceFromHome: Number(formData.distanceFromHome),
        skills: formData.skills.split(",").map(s => s.trim()).filter(s => s)
      };

      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setAddModalOpen(false);
        // Reset form
        setFormData({
          name: "", email: "", phone: "", address: "", gender: "Male", bloodGroup: "O+",
          joiningDate: new Date().toISOString().split("T")[0], department: "Engineering",
          designation: "Software Engineer", salary: "75000", bonus: "5000", performanceScore: "3",
          satisfactionScore: "4", workLifeBalance: "4", distanceFromHome: "5", overTime: "No",
          skills: "React, TypeScript"
        });
        fetchEmployees();
      }
    } catch (err) {
      console.error("Error adding employee:", err);
    }
  };

  // Delete Employee
  const handleDeleteEmployee = async (id: string) => {
    if (!window.confirm("Are you absolutely sure you want to delete this employee record?")) return;
    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setSelectedEmp(null);
        fetchEmployees();
      }
    } catch (err) {
      console.error("Error deleting employee:", err);
    }
  };

  // Bulk Import CSV
  const handleBulkImport = async () => {
    if (!bulkCsvText.trim()) return;
    try {
      const lines = bulkCsvText.split("\n");
      const headers = lines[0].split(",").map(h => h.trim());
      
      const parsedEmployees = lines.slice(1).map(line => {
        const values = line.split(",").map(v => v.trim());
        const emp: any = {};
        headers.forEach((header, idx) => {
          emp[header] = values[idx];
        });
        return emp;
      }).filter(e => e.name);

      const res = await fetch("/api/employees/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employees: parsedEmployees })
      });

      if (res.ok) {
        setBulkModalOpen(false);
        setBulkCsvText("");
        fetchEmployees();
      }
    } catch (err) {
      console.error("Error with bulk import:", err);
    }
  };

  // Export Filtered Directory to CSV file
  const handleExportCSV = () => {
    // For local convenience, we request all from the endpoint matching filters without limits
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Employee ID", "Name", "Email", "Department", "Designation", "Salary", "Overtime", "Satisfaction"].join(",") + "\n"
      + employees.map(e => [e.id, e.name, e.email, e.department, e.designation, e.salary, e.overTime, e.satisfactionScore].join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Enterprise_Employees_Export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters Panel */}
      <div className="p-6 bg-white border border-slate-200 rounded-none shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-4 h-4 text-slate-400" />
            </span>
            <input 
              type="text" 
              placeholder="Search directory by ID, name, designation, or skills..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800 focus:bg-white transition-all text-slate-800"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setAddModalOpen(true)}
              className="px-4 py-2.5 bg-blue-600 text-white font-bold uppercase tracking-wider rounded-none text-[11px] flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-md shadow-blue-100"
            >
              <Plus className="w-4 h-4" />
              Add Employee
            </button>
            <button
              onClick={() => setBulkModalOpen(true)}
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold uppercase tracking-wider rounded-none text-[11px] flex items-center gap-2 transition-colors"
            >
              <Upload className="w-4 h-4" />
              Import CSV
            </button>
            <button
              onClick={handleExportCSV}
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold uppercase tracking-wider rounded-none text-[11px] flex items-center gap-2 transition-colors"
            >
              <FileDown className="w-4 h-4" />
              Export Directory
            </button>
          </div>
        </div>

        {/* Sliders and Dropdown Filters Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-4 border-t border-slate-150">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Department</label>
            <select
              value={deptFilter}
              onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800 text-slate-700 font-medium"
            >
              <option value="">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="Sales">Sales</option>
              <option value="Marketing">Marketing</option>
              <option value="Human Resources">Human Resources</option>
              <option value="Finance">Finance</option>
              <option value="Operations">Operations</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800 text-slate-700 font-medium"
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Terminated">Departed / Left</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">ML Risk Level</label>
            <select
              value={riskFilter}
              onChange={(e) => { setRiskFilter(e.target.value); setPage(1); }}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800 text-slate-700 font-medium"
            >
              <option value="">All Risks</option>
              <option value="Low">Low Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="High">High Attrition Danger</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Performance</label>
            <select
              value={perfFilter}
              onChange={(e) => { setPerfFilter(e.target.value); setPage(1); }}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800 text-slate-700 font-medium"
            >
              <option value="">All Ratings</option>
              <option value="5">5 Star (Outstanding)</option>
              <option value="4">4 Star (Exceeds)</option>
              <option value="3">3 Star (Meets)</option>
              <option value="2">2 Star (Needs Imp)</option>
              <option value="1">1 Star (Unsatisfactory)</option>
            </select>
          </div>

          <div className="col-span-2 md:col-span-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Rows per Page</label>
            <select
              value={limit}
              onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800 text-slate-700 font-medium"
            >
              <option value="12">12 Items</option>
              <option value="24">24 Items</option>
              <option value="48">48 Items</option>
              <option value="100">100 Items</option>
            </select>
          </div>
        </div>
      </div>

      {/* Directory Grid View */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="animate-spin rounded-none h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : employees.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-none shadow-sm">
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">No employee records match the active criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {employees.map((emp) => {
            const riskColors = {
              Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
              Medium: "bg-amber-50 text-amber-700 border-amber-200",
              High: "bg-red-50 text-red-700 border-red-200"
            };
            const risk = emp.riskLevel || "Low";
            const borderLeftColor = risk === "High" ? "border-l-red-500" : risk === "Medium" ? "border-l-amber-500" : "border-l-emerald-500";

            return (
              <motion.div
                layout
                key={emp.id}
                onClick={() => { setSelectedEmp(emp); setDetailTab("info"); }}
                className={`bg-white border border-slate-200 border-l-4 ${borderLeftColor} hover:border-slate-400 rounded-none p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <img 
                      src={emp.profilePic} 
                      alt={emp.name} 
                      className="w-11 h-11 rounded-none border border-slate-200 object-cover shrink-0" 
                      referrerPolicy="no-referrer"
                    />
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-none border uppercase tracking-wider font-mono ${riskColors[risk]}`}>
                      {risk === "High" ? "High Risk" : risk === "Medium" ? "Med Risk" : "Stable"}
                    </span>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-800 text-sm truncate">{emp.name}</h5>
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">{emp.id}</span>
                    <span className="text-xs text-slate-500 mt-1 block truncate">{emp.designation}</span>
                    <span className="text-[10px] font-bold text-slate-600 block mt-0.5 uppercase tracking-wider">{emp.department}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <div>
                    <span className="block text-[9px] text-slate-400 uppercase font-bold tracking-wider">Salary</span>
                    <span className="font-bold text-slate-700 font-mono">₹{emp.salary.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[9px] text-slate-400 uppercase font-bold tracking-wider">Performance</span>
                    <span className="font-bold text-teal-600 font-mono">★ {emp.performanceScore}/5</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-none shadow-sm">
        <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">
          Showing <span className="font-mono text-slate-800">{employees.length}</span> of <span className="font-mono text-slate-800">{total}</span> employees
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-1.5 hover:bg-slate-50 border border-slate-200 rounded-none disabled:opacity-40 transition-colors text-slate-600"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs px-3 font-bold uppercase tracking-wider text-slate-700">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-1.5 hover:bg-slate-50 border border-slate-200 rounded-none disabled:opacity-40 transition-colors text-slate-600"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>      {/* Slide-over Profile Details Drawer */}
      <AnimatePresence>
        {selectedEmp && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex justify-end"
          >
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full max-w-2xl bg-white h-screen overflow-y-auto shadow-2xl flex flex-col rounded-none"
            >
              {/* Drawer Header */}
              <div className="p-6 bg-slate-900 text-white flex justify-between items-start rounded-none">
                <div className="flex gap-4">
                  <img src={selectedEmp.profilePic} alt={selectedEmp.name} className="w-16 h-16 rounded-none border-2 border-slate-700 object-cover" referrerPolicy="no-referrer" />
                  <div>
                    <h3 className="font-bold text-base uppercase tracking-wider">{selectedEmp.name}</h3>
                    <span className="text-[10px] text-slate-400 font-mono tracking-wider block">{selectedEmp.id}</span>
                    <p className="text-xs text-blue-400 mt-1 font-bold uppercase tracking-widest">{selectedEmp.designation}</p>
                    <p className="text-[10px] text-slate-300 uppercase tracking-widest">{selectedEmp.department}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedEmp(null)}
                  className="p-1.5 hover:bg-slate-800 rounded-none text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Drawer Tabs */}
              <div className="border-b border-slate-200 bg-slate-50 flex text-[10px] font-bold tracking-widest uppercase overflow-x-auto shrink-0">
                {(["info", "performance", "compensation", "promotion", "documents"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setDetailTab(tab)}
                    className={`px-5 py-3 border-b-2 transition-colors whitespace-nowrap rounded-none ${
                      detailTab === tab 
                        ? "border-blue-600 text-blue-600 bg-white" 
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Drawer Content */}
              <div className="flex-1 p-6 space-y-6">
                {detailTab === "info" && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-none">
                        <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">Contact Email</span>
                        <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 font-mono">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          {selectedEmp.email}
                        </span>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-none">
                        <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">Mobile Phone</span>
                        <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 font-mono">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {selectedEmp.phone}
                        </span>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-none col-span-2">
                        <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">Permanent Address</span>
                        <span className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {selectedEmp.address}
                        </span>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-none">
                        <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">Emergency Contact</span>
                        <span className="text-xs font-bold text-slate-700 block">{selectedEmp.emergencyContact}</span>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-none">
                        <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">Joining Date</span>
                        <span className="text-xs font-bold text-slate-700 block font-mono">{selectedEmp.joiningDate}</span>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-none">
                        <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">Blood Group</span>
                        <span className="text-xs font-bold text-slate-700 block font-mono">{selectedEmp.bloodGroup}</span>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-none">
                        <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">Experience Tenure</span>
                        <span className="text-xs font-bold text-slate-700 block font-mono">{selectedEmp.experienceYears} Years</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Core Competencies & Skills</span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedEmp.skills.map(s => (
                          <span key={s} className="px-2.5 py-1 bg-slate-50 text-slate-700 border border-slate-200 text-xs font-mono font-bold rounded-none">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-teal-50/50 border border-teal-200 border-l-4 border-l-teal-600 rounded-none flex justify-between items-center">
                      <div>
                        <span className="text-xs font-bold text-teal-800 uppercase tracking-wider block">Retention ML Forecast Sandbox</span>
                        <p className="text-[11px] text-teal-600 mt-1 font-medium">Perform advanced retention forecasts and run salary adjustments for this employee</p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedEmployeeIdForPrediction(selectedEmp.id);
                          setSelectedEmp(null);
                          setTab("predict");
                        }}
                        className="px-3 py-2 bg-teal-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-none hover:bg-teal-700 transition-colors flex items-center gap-1.5 shadow-sm"
                      >
                        <Brain className="w-3.5 h-3.5" />
                        ML Predict
                      </button>
                    </div>
                  </div>
                )}

                {detailTab === "performance" && (
                  <div className="space-y-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Performance Log & History</span>
                    <div className="space-y-3">
                      {selectedEmp.performanceHistory && selectedEmp.performanceHistory.length > 0 ? (
                        selectedEmp.performanceHistory.map((ph, idx) => (
                          <div key={idx} className="p-4 bg-white border border-slate-200 rounded-none flex justify-between items-start">
                            <div>
                              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Year {ph.year} Review</span>
                              <p className="text-xs text-slate-500 mt-1">{ph.feedback}</p>
                            </div>
                            <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-800 font-bold text-xs rounded-none font-mono">
                              ★ {ph.score}/5
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-none flex items-center gap-3">
                          <FileCheck2 className="w-5 h-5 text-slate-400" />
                          <div>
                            <span className="text-xs font-bold text-slate-800 block uppercase tracking-wider">No Historical Performance Record</span>
                            <span className="text-[11px] text-slate-500">Employee was joined recently in {selectedEmp.joiningDate}. Next cycle in April.</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {detailTab === "compensation" && (
                  <div className="space-y-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Compensation History</span>
                    <div className="space-y-3">
                      <div className="p-4 bg-white border border-slate-200 rounded-none flex justify-between items-center">
                        <div>
                          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Current Salary Scale</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5 uppercase tracking-wider">Reflecting market performance rates</span>
                        </div>
                        <span className="text-base font-bold text-slate-800 font-mono">
                          ₹{selectedEmp.salary.toLocaleString("en-IN")} / year
                        </span>
                      </div>
                      {selectedEmp.salaryHistory && selectedEmp.salaryHistory.map((sh, idx) => (
                        <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-none flex justify-between items-center text-xs">
                          <div>
                            <span className="font-bold text-slate-800">Increment Adjustment on {sh.date}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5 uppercase tracking-wider">Performance raise cycle</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-slate-700 block font-mono">₹{sh.amount.toLocaleString("en-IN")}</span>
                            <span className="text-[10px] text-green-600 font-bold uppercase tracking-wider font-mono">+{sh.percentageIncrease}% Raise</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {detailTab === "promotion" && (
                  <div className="space-y-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Promotions Timeline</span>
                    {selectedEmp.promotionHistory && selectedEmp.promotionHistory.length > 0 ? (
                      selectedEmp.promotionHistory.map((pr, idx) => (
                        <div key={idx} className="p-4 bg-white border border-slate-200 rounded-none flex gap-3 text-xs">
                          <History className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-slate-800 uppercase tracking-wider">{pr.newDesignation}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">Date: {pr.date}</span>
                            <p className="text-slate-600 mt-2 italic font-serif">" {pr.reason} "</p>
                            <span className="text-[9px] text-slate-400 block mt-2 uppercase tracking-widest">Previous Role: {pr.prevDesignation}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No promotions tracked for this employee in the current cycle.</p>
                    )}
                  </div>
                )}

                {detailTab === "documents" && (
                  <div className="space-y-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Documents Repository</span>
                    <div className="space-y-2">
                      {selectedEmp.documents && selectedEmp.documents.map((doc, idx) => (
                        <div key={idx} className="p-3 bg-white border border-slate-200 rounded-none flex justify-between items-center text-xs">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-slate-400" />
                            <div>
                              <span className="font-bold text-slate-800 block">{doc.name}</span>
                              <span className="text-[10px] text-slate-400 font-mono">{doc.size} | Uploaded: {doc.uploadDate}</span>
                            </div>
                          </div>
                          <button className="text-blue-600 hover:underline font-bold uppercase text-[10px] tracking-wider">Download</button>
                        </div>
                      ))}
                      
                      <div className="p-5 border-2 border-dashed border-slate-200 rounded-none text-center space-y-2 mt-4 hover:border-slate-450 transition-colors">
                        <Upload className="w-6 h-6 text-slate-400 mx-auto" />
                        <div>
                          <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">Drag & drop files here to upload</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider">PDF, DOCX up to 10MB</p>
                        </div>
                        <button className="px-3 py-1.5 bg-slate-100 border border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-200 rounded-none">Browse Files</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Footer Actions */}
              <div className="p-4 border-t border-slate-200 bg-slate-50 shrink-0 flex justify-between gap-3 rounded-none">
                <button
                  onClick={() => handleDeleteEmployee(selectedEmp.id)}
                  className="px-4 py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-[10px] font-bold uppercase tracking-widest rounded-none transition-colors flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                  Terminate Record
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedEmp(null)}
                    className="px-5 py-2 border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-[10px] font-bold uppercase tracking-widest rounded-none transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Employee Modal */}
      <AnimatePresence>
        {addModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-white border border-slate-300 rounded-none shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-5 border-b border-slate-200 bg-slate-900 text-white flex justify-between items-center shrink-0 rounded-none">
                <h4 className="font-bold text-xs uppercase tracking-widest">Add New Employee Record</h4>
                <button onClick={() => setAddModalOpen(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>

              <form onSubmit={handleAddEmployee} className="flex-1 p-6 space-y-4 overflow-y-auto text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                    <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-850" />
                  </div>
                  <div>
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Email Address</label>
                    <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-850" />
                  </div>
                  <div>
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Department</label>
                    <select name="department" value={formData.department} onChange={handleInputChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-850 text-slate-700 font-medium">
                      <option value="Engineering">Engineering</option>
                      <option value="Sales">Sales</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Human Resources">Human Resources</option>
                      <option value="Finance">Finance</option>
                      <option value="Operations">Operations</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Designation</label>
                    <input type="text" name="designation" required value={formData.designation} onChange={handleInputChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-850" />
                  </div>
                  <div>
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Base Salary (₹)</label>
                    <input type="number" name="salary" required value={formData.salary} onChange={handleInputChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-850" />
                  </div>
                  <div>
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Expected Bonus (₹)</label>
                    <input type="number" name="bonus" value={formData.bonus} onChange={handleInputChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-850" />
                  </div>
                  <div>
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Performance Rating (1-5)</label>
                    <input type="number" min="1" max="5" name="performanceScore" value={formData.performanceScore} onChange={handleInputChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-850" />
                  </div>
                  <div>
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Overtime Requirements</label>
                    <select name="overTime" value={formData.overTime} onChange={handleInputChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-850 text-slate-700 font-medium">
                      <option value="No">No (Standard 40 hours)</option>
                      <option value="Yes">Yes (Occasional Overtime)</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Core Skills (Comma separated)</label>
                    <input type="text" name="skills" value={formData.skills} onChange={handleInputChange} placeholder="React, Node, TypeScript, SQL" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-850" />
                  </div>
                  <div>
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Commute Distance (km)</label>
                    <input type="number" name="distanceFromHome" value={formData.distanceFromHome} onChange={handleInputChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-850" />
                  </div>
                  <div>
                    <label className="block font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1">Work-Life Balance Rating (1-5)</label>
                    <input type="number" min="1" max="5" name="workLifeBalance" value={formData.workLifeBalance} onChange={handleInputChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-850" />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex justify-end gap-2 shrink-0">
                  <button type="button" onClick={() => setAddModalOpen(false)} className="px-4 py-2 border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-[10px] font-bold uppercase tracking-widest rounded-none">Cancel</button>
                  <button type="submit" className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold uppercase tracking-widest rounded-none shadow-md shadow-blue-100">Save Record</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bulk CSV Import Modal */}
      <AnimatePresence>
        {bulkModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-white border border-slate-300 rounded-none shadow-2xl w-full max-w-xl overflow-hidden flex flex-col"
            >
              <div className="p-5 border-b border-slate-200 bg-slate-900 text-white flex justify-between items-center shrink-0 rounded-none">
                <h4 className="font-bold text-xs uppercase tracking-widest">Bulk Employee CSV Import</h4>
                <button onClick={() => setBulkModalOpen(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>

              <div className="p-6 space-y-4 text-xs">
                <p className="text-slate-500 uppercase font-bold tracking-wider text-[10px]">Paste raw comma-separated CSV values here. Ensure headers are formatted exactly as defined below.</p>
                
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-none font-mono text-[10px] text-slate-600">
                  name,email,department,designation,salary,experienceYears,overTime,satisfactionScore
                </div>

                <textarea
                  rows={8}
                  value={bulkCsvText}
                  onChange={(e) => setBulkCsvText(e.target.value)}
                  placeholder="John Doe,john@company.com,Engineering,Software Engineer,85000,4,No,4"
                  className="w-full p-3 font-mono text-[11px] bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800 focus:bg-white"
                />

                <div className="pt-4 border-t border-slate-200 flex justify-end gap-2 shrink-0">
                  <button type="button" onClick={() => setBulkModalOpen(false)} className="px-4 py-2 border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-[10px] font-bold uppercase tracking-widest rounded-none">Cancel</button>
                  <button type="button" onClick={handleBulkImport} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold uppercase tracking-widest rounded-none flex items-center gap-1.5 shadow-md shadow-blue-100">
                    <Check className="w-4 h-4" />
                    Submit Import
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
