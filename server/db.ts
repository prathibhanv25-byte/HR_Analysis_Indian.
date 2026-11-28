import fs from "fs";
import path from "path";
import SqliteDatabase, { Database as SqliteConnection } from "better-sqlite3";

// Define schema structures
export interface User {
  id: string;
  email: string;
  passwordHash: string;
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
  attendanceRate: number; // percentage, e.g. 98.4
  performanceScore: number; // 1 to 5
  skills: string[];
  certifications: string[];
  projectsCount: number;
  experienceYears: number;
  status: "Active" | "On Leave" | "Terminated";
  profilePic: string;
  
  // Attrition & engagement fields (for AI Prediction)
  satisfactionScore: number; // 1 to 5
  workLifeBalance: number; // 1 to 5
  distanceFromHome: number; // km
  overTime: "Yes" | "No";
  lastPromotionYears: number;
  trainingHours: number;
  
  // History
  promotionHistory: Array<{ date: string; prevDesignation: string; newDesignation: string; reason: string }>;
  salaryHistory: Array<{ date: string; amount: number; percentageIncrease: number }>;
  trainingHistory: Array<{ title: string; date: string; duration: number; status: string }>;
  performanceHistory: Array<{ year: number; score: number; feedback: string }>;
  documents: Array<{ name: string; type: string; uploadDate: string; size: string; url: string }>;
}

export interface Department {
  id: string;
  name: string;
  headId: string;
  headName: string;
  budget: number;
  goals: string[];
  projects: string[];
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

interface DatabaseSchema {
  users: User[];
  employees: Employee[];
  departments: Department[];
  auditLogs: AuditLog[];
  tasks: Task[];
  notifications: SystemNotification[];
}

const DB_FILE = path.join(process.cwd(), "server", "data", "hr_analytics.db");

// Each table stores one row per record: the primary `id` column for easy
// inspection with any SQLite browser, plus the full record serialized as
// JSON in `data` (since the app's business logic already operates on
// complete in-memory arrays — this keeps every existing method's behavior
// identical while giving the dataset real persistent SQLite storage).
const TABLES: Array<{ name: keyof DatabaseSchema; table: string }> = [
  { name: "users", table: "users" },
  { name: "employees", table: "employees" },
  { name: "departments", table: "departments" },
  { name: "auditLogs", table: "audit_logs" },
  { name: "tasks", table: "tasks" },
  { name: "notifications", table: "notifications" }
];

export class Database {
  private static data: DatabaseSchema = {
    users: [],
    employees: [],
    departments: [],
    auditLogs: [],
    tasks: [],
    notifications: []
  };

  private static conn: SqliteConnection;

  static initialize() {
    // Ensure dir exists
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const isNewFile = !fs.existsSync(DB_FILE);

    Database.conn = new SqliteDatabase(DB_FILE);
    Database.conn.pragma("journal_mode = WAL");

    for (const { table } of TABLES) {
      Database.conn.exec(
        `CREATE TABLE IF NOT EXISTS ${table} (id TEXT PRIMARY KEY, data TEXT NOT NULL)`
      );
    }

    if (!isNewFile) {
      try {
        Database.loadFromSqlite();
        console.log(`Database loaded successfully from SQLite. Records: ${Database.data.employees.length} employees.`);
        if (Database.data.employees.length > 0) {
          return;
        }
      } catch (err) {
        console.error("Error reading SQLite database, re-seeding...", err);
      }
    }

    // Seed Database
    Database.seed();
  }

  private static loadFromSqlite() {
    for (const { name, table } of TABLES) {
      const rows = Database.conn.prepare(`SELECT data FROM ${table}`).all() as Array<{ data: string }>;
      (Database.data as any)[name] = rows.map(r => JSON.parse(r.data));
    }
  }

  static save() {
    // Full-state sync: clears and rewrites every table from the in-memory
    // cache in a single transaction. Mirrors the previous "write the whole
    // JSON file" semantics that the rest of the codebase already relies on
    // (callers mutate Database.data / the arrays returned by the getters,
    // then call Database.save()).
    const runSave = Database.conn.transaction(() => {
      for (const { name, table } of TABLES) {
        Database.conn.prepare(`DELETE FROM ${table}`).run();
        const insert = Database.conn.prepare(`INSERT INTO ${table} (id, data) VALUES (?, ?)`);
        for (const record of Database.data[name] as Array<{ id: string }>) {
          insert.run(record.id, JSON.stringify(record));
        }
      }
    });
    runSave();
  }

  // Getters
  static getUsers() { return Database.data.users; }
  static getEmployees() { return Database.data.employees; }
  static getDepartments() { return Database.data.departments; }
  static getAuditLogs() { return Database.data.auditLogs; }
  static getTasks() { return Database.data.tasks; }
  static getNotifications() { return Database.data.notifications; }

  // Setters/CRUD Helpers
  static addEmployee(emp: Employee) {
    Database.data.employees.push(emp);
    Database.save();
  }

  static updateEmployee(id: string, updated: Partial<Employee>) {
    const index = Database.data.employees.findIndex(e => e.id === id);
    if (index !== -1) {
      Database.data.employees[index] = { ...Database.data.employees[index], ...updated };
      Database.save();
      return Database.data.employees[index];
    }
    return null;
  }

  static deleteEmployee(id: string) {
    const initialLen = Database.data.employees.length;
    Database.data.employees = Database.data.employees.filter(e => e.id !== id);
    if (Database.data.employees.length !== initialLen) {
      Database.save();
      return true;
    }
    return false;
  }

  static addAuditLog(userId: string, userName: string, role: string, action: string, details: string) {
    const log: AuditLog = {
      id: "LOG-" + Math.random().toString(36).substring(2, 9).toUpperCase(),
      userId,
      userName,
      role,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    Database.data.auditLogs.unshift(log);
    // Keep logs size reasonable
    if (Database.data.auditLogs.length > 500) {
      Database.data.auditLogs = Database.data.auditLogs.slice(0, 500);
    }
    Database.save();
  }

  static addTask(task: Omit<Task, "id">) {
    const newTask: Task = {
      id: "TSK-" + Math.random().toString(36).substring(2, 9).toUpperCase(),
      ...task
    };
    Database.data.tasks.push(newTask);
    Database.save();
    return newTask;
  }

  static updateTask(id: string, status: Task["status"]) {
    const index = Database.data.tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      Database.data.tasks[index].status = status;
      Database.save();
      return Database.data.tasks[index];
    }
    return null;
  }

  static addNotification(title: string, message: string, type: SystemNotification["type"]) {
    const notification: SystemNotification = {
      id: "NTF-" + Math.random().toString(36).substring(2, 9).toUpperCase(),
      title,
      message,
      type,
      timestamp: new Date().toISOString(),
      read: false
    };
    Database.data.notifications.unshift(notification);
    if (Database.data.notifications.length > 100) {
      Database.data.notifications = Database.data.notifications.slice(0, 100);
    }
    Database.save();
    return notification;
  }

  static markAllNotificationsRead() {
    Database.data.notifications.forEach(n => n.read = true);
    Database.save();
  }

  private static seed() {
    console.log("Starting Seeding Process for 1000 Employee Records...");

    // 1. Setup default Users
    const defaultUsers: User[] = [
      {
        id: "USR-001",
        email: "admin@company.com",
        passwordHash: "$2b$10$UvG9Z98.f.Xy.CqF3j9pPeoVzUu3S1FpP0i0pC6N0pI9eLeTae.ea", // admin123
        name: "Rajesh Khanna",
        role: "Admin"
      },
      {
        id: "USR-002",
        email: "hr@company.com",
        passwordHash: "$2b$10$UvG9Z98.f.Xy.CqF3j9pPeoVzUu3S1FpP0i0pC6N0pI9eLeTae.ea", // admin123
        name: "Anjali Iyer",
        role: "HR Manager"
      },
      {
        id: "USR-003",
        email: "engineering@company.com",
        passwordHash: "$2b$10$UvG9Z98.f.Xy.CqF3j9pPeoVzUu3S1FpP0i0pC6N0pI9eLeTae.ea", // admin123
        name: "Arjun Mehta",
        role: "Department Manager",
        department: "Engineering"
      },
      {
        id: "USR-004",
        email: "employee@company.com",
        passwordHash: "$2b$10$UvG9Z98.f.Xy.CqF3j9pPeoVzUu3S1FpP0i0pC6N0pI9eLeTae.ea", // admin123
        name: "Sneha Kapoor",
        role: "Employee"
      }
    ];

    // Names generators helper lists (Indian names)
    const firstNamesMale = ["Rama", "Arjun", "Aditya", "Vikram", "Rohit", "Amit", "Ravi", "Suresh", "Ramesh", "Anil", "Sanjay", "Rajesh", "Vijay", "Ajay", "Manoj", "Deepak", "Sunil", "Ashok", "Pradeep", "Naveen", "Arun", "Kiran", "Karthik", "Sathish", "Ganesh", "Mahesh", "Prakash", "Vinod", "Ramesh", "Sandeep", "Vivek", "Rahul", "Rakesh", "Nikhil", "Siddharth", "Aakash", "Harish", "Manish", "Yogesh", "Gaurav", "Abhishek", "Varun", "Krishna", "Girish", "Sameer", "Vikas", "Ankit", "Tarun", "Vishal", "Lakshman"];
    const firstNamesFemale = ["Sita", "Priya", "Anjali", "Neha", "Pooja", "Kavya", "Divya", "Swati", "Meera", "Deepika", "Sneha", "Anita", "Sunita", "Kavita", "Shruti", "Nisha", "Rekha", "Geeta", "Lakshmi", "Radha", "Asha", "Usha", "Manju", "Rani", "Suman", "Jyoti", "Preeti", "Ritu", "Shalini", "Aarti", "Vidya", "Padma", "Sarita", "Bhavana", "Kirti", "Madhavi", "Poornima", "Sarika", "Sowmya", "Tanvi", "Anusha", "Ishita", "Nandini", "Rachana", "Shreya", "Vandana", "Yamini", "Charu", "Gauri", "Harini"];
    const lastNames = ["Sharma", "Verma", "Gupta", "Kumar", "Singh", "Patel", "Reddy", "Rao", "Nair", "Iyer", "Iyengar", "Menon", "Pillai", "Krishnan", "Naidu", "Chauhan", "Yadav", "Mishra", "Tiwari", "Dubey", "Pandey", "Joshi", "Desai", "Shah", "Mehta", "Agarwal", "Bansal", "Malhotra", "Kapoor", "Chopra", "Khanna", "Arora", "Bhatia", "Saxena", "Srivastava", "Trivedi", "Choudhary", "Rathore", "Chatterjee", "Banerjee", "Mukherjee", "Bose", "Ghosh", "Sengupta", "Das", "Sen", "Gowda", "Hegde", "Shetty", "Kulkarni"];

    const departments = [
      { name: "Engineering", head: "Arjun Mehta", designation: "Software Engineer", skills: ["React", "TypeScript", "Node.js", "Python", "SQL", "Docker", "AWS", "Java", "C++"] },
      { name: "Sales", head: "Rohit Sharma", designation: "Sales Executive", skills: ["Lead Generation", "CRM", "Negotiation", "Cold Calling", "Public Speaking", "Enterprise Sales"] },
      { name: "Marketing", head: "Kavya Reddy", designation: "Marketing Specialist", skills: ["SEO", "Copywriting", "Google Ads", "Content Strategy", "Brand Management", "Social Media Analytics"] },
      { name: "Human Resources", head: "Anjali Iyer", designation: "HR Specialist", skills: ["Talent Acquisition", "Employee Relations", "Conflict Resolution", "HRIS", "Onboarding", "Compliance"] },
      { name: "Finance", head: "Deepika Rao", designation: "Financial Analyst", skills: ["Financial Modeling", "Excel", "Budgeting", "Auditing", "Taxation", "Risk Assessment"] },
      { name: "Operations", head: "Vikram Nair", designation: "Operations Manager", skills: ["Supply Chain", "Logistics", "Process Optimization", "Agile", "Vendor Management", "Quality Assurance"] }
    ];

    const bloodGroups = ["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"];
    const streets = ["MG Road", "Brigade Road", "Anna Salai", "Linking Road", "Park Street", "FC Road", "Marine Drive", "Residency Road", "Banjara Hills Road", "Sector 18 Road"];
    const cities = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune", "Kolkata", "Ahmedabad", "Jaipur", "Gurugram"];

    const skillsPool = ["React", "TypeScript", "Node.js", "Python", "SQL", "Docker", "AWS", "UI/UX Design", "Project Management", "Data Analysis", "Communication", "Java", "C#", "Agile Methodology", "Excel", "Financial Modeling", "Public Speaking", "SEO", "Salesforce", "Strategic Planning"];
    const certificationsPool = ["AWS Certified Cloud Practitioner", "Project Management Professional (PMP)", "Certified ScrumMaster (CSM)", "Google Analytics Individual Qualification", "Oracle Certified Professional", "SHRM Certified Professional (SHRM-CP)", "CPA (Certified Public Accountant)", "Salesforce Certified Administrator", "Microsoft Certified: Azure Solutions Architect", "CompTIA Security+"];

    // Unsplash profile pictures of business professionals (avatars)
    const malePics = [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop&crop=face"
    ];
    const femalePics = [
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&h=150&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1548142813-c348350df52b?w=150&h=150&fit=crop&crop=face"
    ];

    // Seed Employees List
    const employees: Employee[] = [];

    // First generate structural managers for each department (to have actual references)
    const managerEntities: Record<string, { id: string; name: string }> = {};

    departments.forEach((dept, idx) => {
      const managerId = `EMP-00${idx + 1}`;
      managerEntities[dept.name] = {
        id: managerId,
        name: dept.head
      };
    });

    // Populate the 1000 records
    for (let i = 1; i <= 1000; i++) {
      const isManager = i <= departments.length;
      const id = isManager ? `EMP-00${i}` : `EMP-${String(i).padStart(4, "0")}`;
      
      const gender = Math.random() > 0.48 ? "Male" : (Math.random() > 0.08 ? "Female" : "Non-Binary");
      const name = isManager 
        ? departments[i - 1].head 
        : (gender === "Male" 
            ? firstNamesMale[Math.floor(Math.random() * firstNamesMale.length)] 
            : firstNamesFemale[Math.floor(Math.random() * firstNamesFemale.length)]
          ) + " " + lastNames[Math.floor(Math.random() * lastNames.length)];

      const deptObj = isManager ? departments[i - 1] : departments[Math.floor(Math.random() * departments.length)];
      const department = deptObj.name;
      
      let designation = deptObj.designation;
      if (!isManager) {
        const level = Math.random();
        if (level < 0.2) designation = "Junior " + designation;
        else if (level < 0.6) designation = designation;
        else if (level < 0.9) designation = "Senior " + designation;
        else designation = "Lead " + designation;
      } else {
        designation = "Department Head & Director of " + department;
      }

      const email = name.toLowerCase().replace(/\s+/g, ".") + "@company.com";
      const phone = `+91 ${Math.floor(Math.random() * 4) + 6}${String(Math.floor(Math.random() * 900000000) + 100000000)}`;
      const address = `${Math.floor(Math.random() * 9000) + 100} ${streets[Math.floor(Math.random() * streets.length)]}, ${cities[Math.floor(Math.random() * cities.length)]}`;
      const bloodGroup = bloodGroups[Math.floor(Math.random() * bloodGroups.length)];
      
      const dobYear = 2026 - (Math.floor(Math.random() * 38) + 22); // age 22 to 60
      const dobMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, "0");
      const dobDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
      const dob = `${dobYear}-${dobMonth}-${dobDay}`;

      // Joining Date (between 2016 and 2025)
      const joinYear = Math.floor(Math.random() * 10) + 2016;
      const joinMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, "0");
      const joinDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
      const joiningDate = `${joinYear}-${joinMonth}-${joinDay}`;
      const experienceYears = 2026 - joinYear + Math.floor(Math.random() * 3);

      const manager = managerEntities[department];
      const managerId = isManager ? "" : manager.id;
      const managerName = isManager ? "" : manager.name;

      // Salary scale based on role & tenure (in INR, annual — realistic Indian LPA bands)
      let salary = Math.floor(Math.random() * 300000) + 400000; // Junior: ₹4L - ₹7L
      if (designation.includes("Senior")) salary = Math.floor(Math.random() * 700000) + 900000; // Senior: ₹9L - ₹16L
      if (designation.includes("Lead")) salary = Math.floor(Math.random() * 1200000) + 1800000; // Lead: ₹18L - ₹30L
      if (isManager) salary = Math.floor(Math.random() * 2500000) + 3500000; // Director: ₹35L - ₹60L
      
      const bonus = Math.floor(salary * (Math.random() * 0.15));
      const attendanceRate = Number((Math.random() * 15 + 85).toFixed(1)); // 85% - 100%
      const performanceScore = isManager ? 4 : Math.floor(Math.random() * 3) + 3; // mostly 3, 4, 5. Some low performers seeded below.

      // Attrition parameters (Structured with correlations to create high quality prediction potential!)
      // Attrition factors: Overtime, Salary, Distance, Satisfaction, YearsSinceLastPromotion
      const workLifeBalance = Math.floor(Math.random() * 3) + 3; // 3, 4, 5
      const satisfactionScore = Math.floor(Math.random() * 4) + 2; // 2, 3, 4, 5
      const distanceFromHome = Math.floor(Math.random() * 28) + 2; // 2-30 km
      const overTime = Math.random() > 0.75 ? "Yes" : "No";
      const lastPromotionYears = Math.floor(Math.random() * 6);
      const trainingHours = Math.floor(Math.random() * 45) + 5; // 5 to 50 hours
      const projectsCount = Math.floor(Math.random() * 5) + 2; // 2 to 6 projects

      // Choose picture
      let profilePic = "";
      if (gender === "Male") {
        profilePic = malePics[Math.floor(Math.random() * malePics.length)];
      } else {
        profilePic = femalePics[Math.floor(Math.random() * femalePics.length)];
      }

      // Generate skills (Subset of pool, plus department matching skills)
      const empSkills = Array.from(new Set([
        ...deptObj.skills.slice(0, 3), 
        skillsPool[Math.floor(Math.random() * skillsPool.length)],
        skillsPool[Math.floor(Math.random() * skillsPool.length)]
      ]));

      // Generate certifications
      const empCerts = Math.random() > 0.4 ? [certificationsPool[Math.floor(Math.random() * certificationsPool.length)]] : [];

      // Create history
      const performanceHistory = [
        { year: 2025, score: performanceScore, feedback: performanceScore >= 4 ? "Exceeded expectation. Excellent contribution to project delivery." : "Meets standards. Reliable execution of duties." },
        { year: 2024, score: Math.max(1, performanceScore - (Math.random() > 0.5 ? 1 : 0)), feedback: "Demonstrated solid performance throughout the year." }
      ];

      const salaryHistory = [
        { date: `${2026 - lastPromotionYears - 1}-04-01`, amount: Math.floor(salary * 0.9), percentageIncrease: 10 }
      ];

      const promotionHistory = lastPromotionYears > 0 ? [
        { 
          date: `${2026 - lastPromotionYears}-01-15`, 
          prevDesignation: "Associate " + deptObj.designation, 
          newDesignation: designation, 
          reason: "Consistent performance and leadership qualities." 
        }
      ] : [];

      const trainingHistory = [
        { title: "Enterprise Cyber Security", date: "2025-06-12", duration: 8, status: "Completed" },
        { title: "Leadership & Conflict Management", date: "2025-11-04", duration: 16, status: "Completed" }
      ];

      // Introduce High Attrition Risk Profiles specifically (so ML model / prediction has clear patterns!)
      let activePerformanceScore = performanceScore;
      let activeSatisfaction = satisfactionScore;
      let activeWorkLife = workLifeBalance;
      let status: "Active" | "On Leave" | "Terminated" = "Active";

      // 10% of employees are terminated or have left (for training historical attrition datasets if needed, or viewing history)
      if (i > 920) {
        status = "Terminated"; // means they recently "Left" the company
      } else if (i > 890) {
        status = "On Leave";
      }

      // Explicitly adjust certain nodes to have perfect high-risk characteristics
      // If employee is low satisfied, high overtime, high distance, low promotion rate
      if (i % 13 === 0 && i > 100 && i < 800) {
        activeSatisfaction = 1;
        activeWorkLife = 1;
        // Make sure it doesn't collide with Managers
        if (!isManager) {
          salary = Math.floor(salary * 0.8); // underpaid
        }
      }

      const employee: Employee = {
        id,
        name,
        email,
        phone,
        address,
        gender,
        bloodGroup,
        emergencyContact: `${gender === "Male" ? "Wife" : "Husband"} (${phone.slice(0, 8)} 444-1234)`,
        dob,
        joiningDate,
        department,
        designation,
        managerId,
        managerName,
        salary,
        bonus,
        attendanceRate,
        performanceScore: activePerformanceScore,
        skills: empSkills,
        certifications: empCerts,
        projectsCount,
        experienceYears,
        status,
        profilePic,
        
        satisfactionScore: activeSatisfaction,
        workLifeBalance: activeWorkLife,
        distanceFromHome,
        overTime,
        lastPromotionYears,
        trainingHours,
        
        promotionHistory,
        salaryHistory,
        trainingHistory,
        performanceHistory,
        documents: [
          { name: "Resume.pdf", type: "PDF", uploadDate: "2025-01-20", size: "342 KB", url: "#" },
          { name: "Degree_Certificate.pdf", type: "PDF", uploadDate: "2025-01-20", size: "1.2 MB", url: "#" }
        ]
      };

      employees.push(employee);
    }

    // Assign seeded employees list
    Database.data.employees = employees;

    // 2. Setup structural Departments stats
    const seededDepartments: Department[] = departments.map((dept, idx) => {
      const deptEmployees = employees.filter(e => e.department === dept.name && e.status === "Active");
      const totalSalary = deptEmployees.reduce((sum, e) => sum + e.salary, 0);
      return {
        id: `DEPT-0${idx + 1}`,
        name: dept.name,
        headId: `EMP-00${idx + 1}`,
        headName: dept.head,
        budget: totalSalary * 1.25, // 25% overhead
        goals: [
          `Improve internal communication and reporting.`,
          `Decrease employee turnover rate in ${dept.name} by 5% this fiscal year.`,
          `Deliver Q3 key business deliverables on schedule.`
        ],
        projects: [
          `Project Core Alpha`,
          `Enterprise Rollout Beta`,
          `Systems Modernization`
        ]
      };
    });

    Database.data.departments = seededDepartments;
    Database.data.users = defaultUsers;

    // 3. Setup static Seed Tasks
    Database.data.tasks = [
      { id: "TSK-001", title: "Conduct performance review for Sales", assignedTo: "EMP-002", assignedToName: "Rohit Sharma", dueDate: "2026-07-20", status: "In Progress", priority: "High" },
      { id: "TSK-002", title: "Prepare attrition risk summary report", assignedTo: "EMP-004", assignedToName: "Anjali Iyer", dueDate: "2026-07-15", status: "Pending", priority: "High" },
      { id: "TSK-003", title: "Review salary structures for Q3", assignedTo: "EMP-001", assignedToName: "Arjun Mehta", dueDate: "2026-07-25", status: "Pending", priority: "Medium" }
    ];

    // 4. Setup Seed Notifications
    Database.data.notifications = [
      { id: "NTF-001", title: "High Attrition Alert", message: "Engineering department has seen a 2% rise in overtime tasks this month.", type: "warning", timestamp: new Date().toISOString(), read: false },
      { id: "NTF-002", title: "System Ready", message: "HR Analytics Database hydrated successfully with 1,000 active employee records.", type: "success", timestamp: new Date().toISOString(), read: false }
    ];

    Database.save();
    console.log("Seeding complete. 1000 employees, 6 departments, and users populated in SQLite database.");
  }
}
