import React, { useState } from "react";
import { 
  Settings, 
  ShieldAlert, 
  Database, 
  Lock, 
  Bell, 
  Cpu, 
  Save, 
  RefreshCw, 
  CheckCircle 
} from "lucide-react";
import { motion } from "motion/react";

export default function SettingsModule() {
  const [geminiKey, setGeminiKey] = useState("••••••••••••••••••••••••");
  const [modelTemp, setModelTemp] = useState(0.4);
  const [alertThreshold, setAlertThreshold] = useState(65);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSaveSettings = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 1200);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="p-6 bg-slate-900 text-white rounded-xl border-l-4 border-l-blue-600 shadow-sm">
        <h4 className="font-bold text-xs uppercase tracking-widest flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-400" />
          HR Pulse Core System Settings
        </h4>
        <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider mt-1">
          Configure security protocols, database synchronization intervals, and machine learning threshold calibrations
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: AI & Core calibrations */}
        <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-sm space-y-5">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block pb-2 border-b border-slate-100 flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-indigo-500" />
            Machine Learning & Attrition Model Config
          </span>

          {/* Model Temp */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
              <span>LLM Response Temperature</span>
              <span className="text-indigo-600 font-mono font-bold">{modelTemp}</span>
            </div>
            <input 
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={modelTemp}
              onChange={(e) => setModelTemp(Number(e.target.value))}
              className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <p className="text-[10px] text-slate-400">Lower values yield deterministic retention playbook guidelines.</p>
          </div>

          {/* Attrition Risk Threshold */}
          <div className="space-y-2 text-xs pt-2">
            <div className="flex justify-between font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
              <span>High Risk Threshold Warning</span>
              <span className="text-indigo-600 font-mono font-bold">{alertThreshold}% Risk Score</span>
            </div>
            <input 
              type="range"
              min="40"
              max="90"
              step="5"
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(Number(e.target.value))}
              className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <p className="text-[10px] text-slate-400">Trigger active notifications when any employee reaches this predicted attrition risk level.</p>
          </div>

          {/* Secrets Placeholder */}
          <div className="space-y-2 text-xs pt-2">
            <span className="font-semibold text-slate-500 uppercase tracking-wider text-[10px] block">Gemini AI Secret Token</span>
            <input 
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-800 text-slate-700"
            />
          </div>
        </div>

        {/* Right Column: Security and Notifications */}
        <div className="bg-white p-5 border border-slate-200 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="space-y-5">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block pb-2 border-b border-slate-100 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-emerald-500" />
              Security & Notifications Controls
            </span>

            {/* Notification Check */}
            <div className="flex items-center justify-between py-2 border-b border-slate-50">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Real-time Push Alerts</span>
                <span className="text-[10px] text-slate-400 leading-normal">Notify when critical roster additions or resignations occur.</span>
              </div>
              <input 
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
            </div>

            {/* Database Sync */}
            <div className="flex items-center justify-between py-2">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Prisma / SQL Database Sync Interval</span>
                <span className="text-[10px] text-slate-400 leading-normal">Seeded records cache interval rate.</span>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 bg-slate-100 border text-slate-700 font-bold rounded-lg uppercase tracking-wider">Every 5m</span>
            </div>
          </div>

          {/* Save button */}
          <div className="pt-6 border-t border-slate-150 flex items-center justify-between mt-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Last Sync: 10 Seconds Ago</span>
            <button 
              onClick={handleSaveSettings}
              disabled={saving}
              className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs uppercase tracking-widest shadow-sm hover:shadow transition-all flex items-center gap-2"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Saving Configuration...
                </>
              ) : saved ? (
                <>
                  <CheckCircle className="w-4 h-4 text-white" />
                  Settings Saved!
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
