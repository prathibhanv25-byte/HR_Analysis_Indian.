export interface User {
  id: string;
  email: string;
  name: string;
  role: "Admin" | "HR Manager" | "Department Manager" | "Employee";
  department?: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  gender: "Male" | "Female" | "Non-Binary";
  bloodGroup: string;
  emergencyContact: string;
  dob: string;
  joiningDate: string;
  department: string;
  designation: string;
  managerId: string;
  managerName?: string;
  salary: number;
  bonus: number;
  attendanceRate: number;
  performanceScore: number;
  skills: string[];
  certifications: string[];
  projectsCount: number;
  experienceYears: number;
  status: "Active" | "On Leave" | "Terminated";
  profilePic: string;
  
  // Engagement
  satisfactionScore: number;
  workLifeBalance: number;
  distanceFromHome: number;
  overTime: "Yes" | "No";
  lastPromotionYears: number;
  trainingHours: number;
  
  // History
  promotionHistory: Array<{ date: string; prevDesignation: string; newDesignation: string; reason: string }>;
  salaryHistory: Array<{ date: string; amount: number; percentageIncrease: number }>;
  trainingHistory: Array<{ title: string; date: string; duration: number; status: string }>;
  performanceHistory: Array<{ year: number; score: number; feedback: string }>;
  documents: Array<{ name: string; type: string; uploadDate: string; size: string; url: string }>;
  riskLevel?: "Low" | "Medium" | "High";
}

export interface Department {
  id: string;
  name: string;
  headId: string;
  headName: string;
  budget: number;
  goals: string[];
  projects: string[];
  employeeCount?: number;
  averageSalary?: number;
  averagePerformance?: number;
  attritionRate?: number;
}

export interface PredictionResult {
  employeeId: string;
  employeeName: string;
  prediction: "Stay" | "Leave";
  probability: number;
  confidenceScore: number;
  riskLevel: "Low" | "Medium" | "High";
  featureImportance: Array<{ feature: string; weight: number }>;
  retentionPlan: string[];
  promotionRecommendation: {
    eligible: boolean;
    recommendedDesignation: string;
    suggestedTimeline: string;
    reasons: string;
  };
  salaryRecommendation: {
    recommendedIncrementPercent: number;
    newSalary: number;
    budgetImpact: number;
  };
  trainingSuggestions: string[];
  careerPath: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  role: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface Task {
  id: string;
  title: string;
  assignedTo: string;
  assignedToName: string;
  dueDate: string;
  status: "Pending" | "In Progress" | "Completed";
  priority: "Low" | "Medium" | "High";
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "danger";
  timestamp: string;
  read: boolean;
}

export interface DashboardData {
  kpis: {
    totalEmployees: number;
    activeEmployees: number;
    onLeaveEmployees: number;
    employeesLeft: number;
    attritionRate: number;
    averageSalary: number;
    averagePerformance: number;
    satisfactionScore: number;
    riskRatio: { High: number; Medium: number; Low: number };
  };
  monthlyTrends: Array<{ name: string; hired: number; left: number }>;
  attritionByDept: Array<{ department: string; rate: number; count: number }>;
  topHighRiskEmployees: Array<{ id: string; name: string; department: string; designation: string; score: number; profilePic: string }>;
}
