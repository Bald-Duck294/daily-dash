"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Cpu,
  RefreshCw,
  Wifi,
  Wind,
  Thermometer,
  Droplets,
  Activity,
  Fan,
  AlertTriangle,
  CheckCircle2,
  Radio,
} from "lucide-react";
import { useLocationIotDashboard } from "../iotDevices.queries";

function formatTimestamp(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function getStatusBadge(status) {
  const s = String(status || "NORMAL").toUpperCase();
  if (s === "CRITICAL" || s === "HAZARDOUS") {
    return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/40";
  }
  if (s === "WARNING" || s === "MODERATE") {
    return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/40";
  }
  return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/40";
}

export default function WashroomIotDashboardV2({ companyId, locationId }) {
  const router = useRouter();
  const [autoRefresh, setAutoRefresh] = useState(true);

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useLocationIotDashboard({
    companyId,
    locationId,
    limit: 50,
    autoRefresh,
  });

  const location = data?.location;
  const device = data?.device;
  const latest = data?.latest;
  const history = Array.isArray(data?.history) ? data.history : [];

  const isOnline = Boolean(latest?.is_online);
  const fanOn = Boolean(latest?.fan_running || latest?.fan_status === "ON");
  const pirActive = Boolean(latest?.pir_detected);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <button
              type="button"
              onClick={() => router.push(`/washrooms?companyId=${companyId || ""}`)}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              title="Back to Washrooms"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-extrabold tracking-wider bg-indigo-600 text-white">
                  V2 TELEMETRY
                </span>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  {location?.name || `Washroom #${locationId}`}
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Location ID: <span className="font-mono text-slate-700 dark:text-slate-300">{locationId}</span>
                {" · "}
                Company ID: <span className="font-mono text-slate-700 dark:text-slate-300">{companyId}</span>
                {device?.device_code && (
                  <>
                    {" · "}
                    Device: <span className="font-mono text-indigo-600 dark:text-cyan-400">{device.device_code}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {data?.configured && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    isOnline
                      ? "bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse"
                      : "bg-rose-500"
                  }`}
                />
                <span>{isOnline ? "Online" : "Offline"}</span>
                {latest?.seconds_since_last_seen != null && (
                  <span className="text-slate-500 dark:text-slate-400 font-mono">
                    ({latest.seconds_since_last_seen}s ago)
                  </span>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                autoRefresh
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/40"
                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              Auto 5s: {autoRefresh ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </header>

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-32 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!isLoading && error && (
          <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 p-5 text-sm text-rose-700 dark:text-rose-200 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />
              <span>
                {error?.response?.data?.message || error.message || "Failed to load IoT dashboard"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => router.push(`/washrooms?companyId=${companyId || ""}`)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-200 hover:bg-rose-100/50 cursor-pointer"
            >
              Back to Washrooms
            </button>
          </div>
        )}

        {/* Not Configured */}
        {!isLoading && !error && data && !data.configured && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
              <Cpu className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              No IoT Device Configured for this Washroom
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              No odour sensor device is currently linked to{" "}
              <span className="text-slate-800 dark:text-slate-200 font-semibold">
                {location?.name || `Washroom #${locationId}`}
              </span>
              .
            </p>
            <button
              type="button"
              onClick={() => router.push(`/washrooms?companyId=${companyId || ""}`)}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Washrooms
            </button>
          </div>
        )}

        {/* Configured Dashboard */}
        {!isLoading && !error && data?.configured && (
          <>
            {/* Status Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                    Air Quality Status
                  </p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {latest?.air_status || latest?.status || "No Readings Yet"}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(
                    latest?.status,
                  )}`}
                >
                  {latest?.status || "WAITING"}
                </span>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                    Exhaust Fan
                  </p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {fanOn ? "Running (ON)" : "Idle (OFF)"}
                  </p>
                </div>
                <div
                  className={`p-2.5 rounded-xl border ${
                    fanOn
                      ? "bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-500/15 dark:border-emerald-500/40 dark:text-emerald-400"
                      : "bg-slate-100 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400"
                  }`}
                >
                  <Fan className={`h-5 w-5 ${fanOn ? "animate-spin" : ""}`} />
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                    WiFi Signal (RSSI)
                  </p>
                  <p className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-1">
                    {latest?.wifi_rssi != null ? `${latest.wifi_rssi} dBm` : "—"}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 dark:bg-blue-500/15 dark:border-blue-500/30 dark:text-blue-400">
                  <Wifi className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* V2 Sensor KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* NH3 */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Ammonia (NH3)
                  </span>
                  <Wind className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                    {latest?.nh3_raw ?? latest?.nh3_value ?? "—"}
                  </span>
                  {latest?.nh3_percent != null && (
                    <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                      ({latest.nh3_percent}%)
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[11px]">
                  {latest?.nh3_alarm ? (
                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 font-semibold">
                      ALARM
                    </span>
                  ) : latest?.nh3_warning ? (
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 font-semibold">
                      WARNING
                    </span>
                  ) : (
                    <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> Normal
                    </span>
                  )}
                </div>
              </div>

              {/* H2S */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    H2S Gas
                  </span>
                  <Wind className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                    {latest?.h2s_raw ?? "—"}
                  </span>
                  {latest?.h2s_percent != null && (
                    <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">
                      ({latest.h2s_percent}%)
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[11px]">
                  {latest?.h2s_alarm ? (
                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 font-semibold">
                      ALARM
                    </span>
                  ) : latest?.h2s_warning ? (
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 font-semibold">
                      WARNING
                    </span>
                  ) : (
                    <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> Normal
                    </span>
                  )}
                </div>
              </div>

              {/* Temperature */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Temperature
                  </span>
                  <Thermometer className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </div>
                <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                  {latest?.temperature != null
                    ? `${Number(latest.temperature).toFixed(1)} °C`
                    : "—"}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">DHT22 Ambient</p>
              </div>

              {/* Humidity */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Humidity
                  </span>
                  <Droplets className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                </div>
                <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                  {latest?.humidity != null
                    ? `${Number(latest.humidity).toFixed(1)} %`
                    : "—"}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Relative Humidity</p>
              </div>

              {/* PIR Motion */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    PIR Motion
                  </span>
                  <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {latest ? (pirActive ? "Detected" : "Clear") : "—"}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Occupancy Sensor</p>
              </div>
            </div>

            {/* Live Readings History Table */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Recent Odour Sensor Telemetry (`odor_readings`)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Showing latest {history.length} packets for {device?.device_code}
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">NH3 Raw</th>
                      <th className="px-4 py-3">H2S Raw</th>
                      <th className="px-4 py-3">Temp</th>
                      <th className="px-4 py-3">Humidity</th>
                      <th className="px-4 py-3">PIR</th>
                      <th className="px-4 py-3">Fan</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                          No telemetry packets recorded yet for this device.
                        </td>
                      </tr>
                    ) : (
                      history.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="px-4 py-2.5 font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {formatTimestamp(row.created_at)}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-cyan-700 dark:text-cyan-300 font-semibold">
                            {row.nh3_raw ?? row.nh3_value ?? "—"}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-purple-700 dark:text-purple-300 font-semibold">
                            {row.h2s_raw ?? "—"}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-slate-700 dark:text-slate-200">
                            {row.temperature != null ? `${Number(row.temperature).toFixed(1)}°C` : "—"}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-slate-700 dark:text-slate-200">
                            {row.humidity != null ? `${Number(row.humidity).toFixed(1)}%` : "—"}
                          </td>
                          <td className="px-4 py-2.5">
                            {row.pir_detected ? (
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Yes</span>
                            ) : (
                              <span className="text-slate-400 dark:text-slate-500">No</span>
                            )}
                          </td>
                          <td className="px-4 py-2.5">
                            {row.fan_running || row.fan_status === "ON" ? (
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">ON</span>
                            ) : (
                              <span className="text-slate-500 dark:text-slate-400">OFF</span>
                            )}
                          </td>
                          <td className="px-4 py-2.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                                row.status,
                              )}`}
                            >
                              {row.status || "NORMAL"}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
