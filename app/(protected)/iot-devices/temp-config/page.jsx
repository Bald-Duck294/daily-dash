"use client";

import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { MapPin, Cpu, RefreshCw, Save, CheckCircle2, AlertCircle } from "lucide-react";
import API_BASE_URL from "@/shared/constants/Constant";

export default function TempIotConfigPage() {
  const { token } = useSelector((state) => state.auth || {});
  const [deviceCode, setDeviceCode] = useState("TOILET_MONITOR_01");
  const [locationId, setLocationId] = useState("");
  const [nh3Warning, setNh3Warning] = useState("1200");
  const [nh3Critical, setNh3Critical] = useState("2500");
  const [h2sWarning, setH2sWarning] = useState("1200");
  const [h2sCritical, setH2sCritical] = useState("2500");
  const [currentConfig, setCurrentConfig] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  
  const loadConfig = useCallback(async () => {
    if (!deviceCode.trim()) return;
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `${API_BASE_URL}/iot/device-config/${encodeURIComponent(deviceCode.trim())}`
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to load device config");
      }
      setCurrentConfig(json.data);
      setLocationId(json.data.location_id || "");
      setNh3Warning(String(json.data.nh3_warning_threshold ?? 1200));
      setNh3Critical(String(json.data.nh3_critical_threshold ?? 2500));
      setH2sWarning(String(json.data.h2s_warning_threshold ?? 1200));
      setH2sCritical(String(json.data.h2s_critical_threshold ?? 2500));
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, [deviceCode]);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const authToken =
        token || (typeof window !== "undefined" ? localStorage.getItem("token") : "");
      const res = await fetch(`${API_BASE_URL}/iot/temp-reassign`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          device_code: deviceCode.trim(),
          location_id: Number(locationId),
          nh3_warning_threshold: Number(nh3Warning),
          nh3_critical_threshold: Number(nh3Critical),
          h2s_warning_threshold: Number(h2sWarning),
          h2s_critical_threshold: Number(h2sCritical),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to update device location");
      }
      setFeedback({ type: "success", text: json.message });
      await loadConfig();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F4F9] dark:bg-[#020617] p-4 sm:p-6">
      <div className="max-w-xl mx-auto bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E7F0] dark:border-[#1E293B] shadow-sm p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#5B4BD6] dark:bg-[#6C5CE7]/20 dark:text-[#A29BFE] flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
                Temp IoT Location Config
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Reassign washroom location ID &amp; gas threshold without re-flashing ESP32
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadConfig}
            disabled={loading}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
            title="Refresh current config"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {currentConfig && (
          <div className="rounded-xl bg-[#F5F6FF] dark:bg-[#090F24] border border-[#E5E8F8] dark:border-[#1E293B] p-4 text-xs space-y-1.5">
            <div className="font-bold text-[#4F46E5] dark:text-[#A5B4FC] uppercase tracking-wider">
              Active Assignment
            </div>
            <div className="text-slate-700 dark:text-slate-200 flex items-center gap-1.5 font-semibold">
              <MapPin className="w-3.5 h-3.5 text-[#5B4BD6]" />
              <span>
                {currentConfig.location_name || "Unassigned"} (Location ID:{" "}
                {currentConfig.location_id || "—"}, Company ID: {currentConfig.company_id})
              </span>
            </div>
            <div className="text-slate-500 dark:text-slate-400">
              NH3: Warn <strong>{currentConfig.nh3_warning_threshold}</strong> / Critical{" "}
              <strong>{currentConfig.nh3_critical_threshold}</strong> &nbsp;|&nbsp; H2S: Warn{" "}
              <strong>{currentConfig.h2s_warning_threshold}</strong> / Critical{" "}
              <strong>{currentConfig.h2s_critical_threshold}</strong>
            </div>
          </div>
        )}

        {feedback && (
          <div
            className={`flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
                : "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Device Code
            </label>
            <input
              type="text"
              value={deviceCode}
              onChange={(e) => setDeviceCode(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-[#5B4BD6]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Location ID (Washroom)
              </label>
              <input
                type="number"
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                placeholder="e.g. 2257"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-[#5B4BD6]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                NH3 Warning Threshold
              </label>
              <input
                type="number"
                value={nh3Warning}
                onChange={(e) => setNh3Warning(e.target.value)}
                placeholder="1200"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-[#5B4BD6]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                NH3 Critical / Alarm
              </label>
              <input
                type="number"
                value={nh3Critical}
                onChange={(e) => setNh3Critical(e.target.value)}
                placeholder="2500"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-[#5B4BD6]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                H2S Warning Threshold
              </label>
              <input
                type="number"
                value={h2sWarning}
                onChange={(e) => setH2sWarning(e.target.value)}
                placeholder="1200"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-[#5B4BD6]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                H2S Critical / Alarm
              </label>
              <input
                type="number"
                value={h2sCritical}
                onChange={(e) => setH2sCritical(e.target.value)}
                placeholder="2500"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-[#5B4BD6]"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 rounded-full bg-[#5B4BD6] hover:bg-[#4F46E5] disabled:opacity-60 text-white font-bold text-sm py-2.5 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? "Updating..." : "Update Device Location"}
          </button>
        </form>
      </div>
    </div>
  );
}
