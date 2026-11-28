import React, { useState } from "react";
import { 
  Users, 
  Shield, 
  UserPlus, 
  Key, 
  Eye, 
  EyeOff, 
  Activity, 
  Lock 
} from "lucide-react";
import { motion } from "motion/react";

interface HRUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Inactive";
  lastLogin: string;
  ipAddress: string;
}

export default function UsersModule() {
  const [userList, setUserList] = useState<HRUser[]>([
    { id: "USR-01", name: "Sarah Jenkins", email: "sarah.jenkins@company.com", role: "Super Admin", status: "Active", lastLogin: "May 14, 2026 - 09:34 AM", ipAddress: "192.168.1.104" },
    { id: "USR-02", name: "Rohan Malhotra", email: "rohan.malhotra@company.com", role: "HR Manager", status: "Active", lastLogin: "May 13, 2026 - 04:12 PM", ipAddress: "192.168.1.112" },
    { id: "USR-03", name: "David Miller", email: "david.miller@company.com", role: "Department Manager", status: "Active", lastLogin: "May 12, 2026 - 11:22 AM", ipAddress: "10.0.4.221" },
    { id: "USR-04", name: "Aria Sterling", email: "aria.sterling@company.com", role: "HR Analyst", status: "Active", lastLogin: "May 14, 2026 - 08:15 AM", ipAddress: "192.168.1.115" },
    { id: "USR-05", name: "Michael Vance", email: "michael.vance@company.com", role: "IT Security Liaison", status: "Inactive", lastLogin: "Apr 28, 2026 - 05:00 PM", ipAddress: "10.0.12.98" }
  ]);

  const toggleStatus = (id: string) => {
    setUserList(prev => prev.map(u => u.id === id ? { ...u, status: u.status === "Active" ? "Inactive" : "Active" } : u));
  };

  return (
    <div className="space-y-6">
      {/* Module Header Banner */}
      <div className="p-6 bg-slate-900 text-white rounded-xl border-l-4 border-l-blue-600 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="font-bold text-xs uppercase tracking-widest flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-400" />
            Security Credentials & Access Governance
          </h4>
          <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">
            Manage administrative access levels, view active auditor logouts, and handle platform user controls
          </p>
        </div>

        <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-lg text-[10px] uppercase tracking-widest shadow-sm hover:shadow transition-all flex items-center gap-1.5 shrink-0">
          <UserPlus className="w-4 h-4" />
          Add Authorized Auditor
        </button>
      </div>

      {/* Directory Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] text-slate-400 font-bold uppercase tracking-wider bg-slate-50">
                <th className="py-3 px-5">Auditor / ID</th>
                <th className="py-3 px-5">Email Address</th>
                <th className="py-3 px-5">Role Permission</th>
                <th className="py-3 px-5">Last Activity Stamp</th>
                <th className="py-3 px-5">Security IP</th>
                <th className="py-3 px-5 text-right">Access Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 font-medium">
              {userList.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/75 transition-colors">
                  <td className="py-3.5 px-5">
                    <span className="font-bold text-slate-800 block">{user.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{user.id}</span>
                  </td>
                  <td className="py-3.5 px-5 text-slate-600">{user.email}</td>
                  <td className="py-3.5 px-5">
                    <span className="inline-flex items-center gap-1.5 text-slate-700 font-bold">
                      <Key className="w-3.5 h-3.5 text-blue-500" />
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-slate-500 font-semibold">{user.lastLogin}</td>
                  <td className="py-3.5 px-5 font-mono text-slate-400">{user.ipAddress}</td>
                  <td className="py-3.5 px-5 text-right">
                    <button 
                      onClick={() => toggleStatus(user.id)}
                      className={`px-3 py-1.5 font-bold rounded text-[10px] uppercase tracking-wider border transition-all ${
                        user.status === "Active" 
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100" 
                          : "bg-red-50 text-red-600 border-red-100 hover:bg-red-100"
                      }`}
                    >
                      {user.status === "Active" ? "Active (Revoke)" : "Inactive (Grant)"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
