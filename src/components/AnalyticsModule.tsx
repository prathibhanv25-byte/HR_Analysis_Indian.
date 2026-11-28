import React, { useState, useEffect } from "react";
import { 
  BarChart3, 
  Users2, 
  UserSquare2, 
  Medal, 
  Briefcase,
  PieChart as PieIcon,
  BarChart2
} from "lucide-react";
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Legend 
} from "recharts";
import { motion } from "motion/react";

interface DemographicsData {
  genderData: Array<{ name: string; value: number }>;
  ageGroups: Array<{ name: string; count: number }>;
  performanceDistribution: Array<{ score: string; count: number }>;
  topSkills: Array<{ skill: string; value: number }>;
}

export default function AnalyticsModule() {
  const [data, setData] = useState<DemographicsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDemographics = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/analytics/demographics");
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error("Error fetching analytics data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDemographics();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-none h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const { genderData, ageGroups, performanceDistribution, topSkills } = data;

  const PIE_COLORS = ["#3B82F6", "#EC4899", "#8B5CF6"]; // Blue, Pink, Purple

  return (
    <div className="space-y-6">
      {/* Visual Analytics Header */}
      <div className="p-6 bg-slate-900 text-white rounded-none border-l-4 border-l-blue-600 shadow-sm space-y-2">
        <h3 className="font-bold text-xs uppercase tracking-widest flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-400" />
          Enterprise Workforce Demographics & Skill Cloud
        </h3>
        <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Comprehensive visualizations of age cohorts, gender balances, performance evaluations, and top specialized skills</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Gender Breakdown */}
        <div className="bg-white p-6 border border-slate-200 border-l-4 border-l-pink-500 rounded-none shadow-sm flex flex-col justify-between min-h-[340px]">
          <div className="pb-2 border-b border-slate-100">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-pink-500" />
              Gender Demographics
            </h4>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono mt-0.5">Proportion of Male, Female, and Non-Binary staff</p>
          </div>
          <div className="h-44 relative flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-[10px] text-slate-500 uppercase font-bold tracking-wider font-mono">
            {genderData.map((g, idx) => (
              <span key={g.name} className="flex items-center gap-1.5 border border-slate-100 px-2 py-1 bg-slate-50">
                <span className="w-2.5 h-2.5" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}></span>
                {g.name}: {g.value}
              </span>
            ))}
          </div>
        </div>

        {/* Age distribution */}
        <div className="bg-white p-6 border border-slate-200 border-l-4 border-l-blue-500 rounded-none shadow-sm flex flex-col justify-between min-h-[340px]">
          <div className="pb-2 border-b border-slate-100">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
              <Users2 className="w-4 h-4 text-blue-500" />
              Age Distribution & Experience Cohorts
            </h4>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono mt-0.5">Total count of staff classified in tenure bands</p>
          </div>
          <div className="h-56 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageGroups} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" name="Staff Count" fill="#3B82F6" radius={[0, 0, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Performance Star Distribution */}
        <div className="bg-white p-6 border border-slate-200 border-l-4 border-l-amber-500 rounded-none shadow-sm flex flex-col justify-between min-h-[340px]">
          <div className="pb-2 border-b border-slate-100">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
              <Medal className="w-4 h-4 text-amber-500" />
              Performance Distribution Curve
            </h4>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono mt-0.5">Distribution frequency of performance scores across staff base</p>
          </div>
          <div className="h-56 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceDistribution} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="score" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" name="Employees" fill="#10B981" radius={[0, 0, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skills ranking cloud */}
        <div className="bg-white p-6 border border-slate-200 border-l-4 border-l-teal-500 rounded-none shadow-sm flex flex-col justify-between min-h-[340px]">
          <div className="pb-2 border-b border-slate-100">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-teal-500" />
              Top Skills Pool Index
            </h4>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono mt-0.5">Top specialized competencies indexed across personnel files</p>
          </div>
          <div className="space-y-4 mt-4 text-xs font-semibold">
            {topSkills.map((sk) => (
              <div key={sk.skill} className="space-y-1.5">
                <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider font-mono">
                  <span className="text-slate-700">{sk.skill}</span>
                  <span className="text-slate-400">{sk.value} certified members</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-none overflow-hidden border border-slate-200">
                  <div className="bg-teal-500 h-full rounded-none" style={{ width: `${Math.min(100, (sk.value / 350) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
