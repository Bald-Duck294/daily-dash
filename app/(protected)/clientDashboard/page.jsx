"use client";

import React, { useState, useMemo } from "react";
import {
  MapPin,
  ClipboardList,
  CheckCircle2,
  UserCheck,
  Sparkles,
  TrendingUp,
  Activity,
  AlertTriangle,
  Sun,
  Moon,
  ShieldCheck,
  Clock,
  Star,
  Plus,
  UserPlus,
} from "lucide-react";

const TREND_DAYS = [
  { label: "Dec 15", cleanings: 42, avgScore: 7.4 },
  { label: "Dec 16", cleanings: 48, avgScore: 7.6 },
  { label: "Dec 17", cleanings: 39, avgScore: 7.2 },
  { label: "Dec 18", cleanings: 56, avgScore: 7.9 },
  { label: "Dec 19", cleanings: 52, avgScore: 7.8 },
  { label: "Dec 20", cleanings: 61, avgScore: 8.1 },
  { label: "Dec 21", cleanings: 58, avgScore: 8.0 },
  { label: "Dec 22", cleanings: 64, avgScore: 8.2 },
  { label: "Dec 23", cleanings: 55, avgScore: 7.7 },
  { label: "Dec 24", cleanings: 68, avgScore: 8.4 },
  { label: "Dec 25", cleanings: 62, avgScore: 8.1 },
  { label: "Dec 26", cleanings: 71, avgScore: 8.5 },
  { label: "Dec 27", cleanings: 65, avgScore: 8.2 },
  { label: "Dec 28", cleanings: 74, avgScore: 8.6 },
];

const HOURLY_ACTIVITY = [2, 1, 3, 5, 8, 11, 14, 12, 9, 13, 15, 11, 8, 6];

const TOP_WASHROOMS = [
  { name: "Moharli Gate VIP Lounge", score: 9.7, avg: 7.0 },
  { name: "Moharli Gate Staff Room", score: 9.6, avg: 7.4 },
  { name: "Palasgaon Entry Gate Unisex", score: 9.0, avg: 7.1 },
  { name: "Kolsa Camp Office", score: 8.9, avg: 8.5 },
  { name: "Kolara Gate Staff Male", score: 8.5, avg: 8.7 },
];

const PENDING_LOCATIONS = [
  { name: "Khatoda Gate New", status: "Never cleaned" },
  { name: "Piparheti Kuti Washroom Unisex", status: "Never cleaned" },
  { name: "Zhari Gate", status: "Never cleaned" },
  { name: "Range Office Kolsa", status: "Never cleaned" },
];

const LIVE_FEED = [
  {
    cleaner: "Arun Dadaji Savkale",
    location: "Navegaon Gate Washroom",
    time: "29m ago",
    score: "7.0",
    sla: "SLA Passed",
  },
  {
    cleaner: "Poonam Pethkar",
    location: "Foundation Office Moharli Male",
    time: "1h ago",
    score: "8.0",
    sla: "SLA Passed",
  },
  {
    cleaner: "Pushpa Sadhupendalwar",
    location: "Kolara Gate Staff Washroom Male",
    time: "1h ago",
    score: "8.5",
    sla: "SLA Passed",
  },
];

const HEATMAP_ROWS = [
  { name: "Belara Gate Unisex", scores: [5.9, 7.8, 8.0, 7.2, 7.3, 7.1, 7.4, 6.9, 7.2, 8.8], avg: 7.3 },
  { name: "Khutwanda", scores: [null, 4.5, 6.4, 5.9, 6.2, 5.8, 5.7, 5.2, 6.8, 6.5], avg: 6.1 },
  { name: "Palasgaon Entry Gate", scores: [9.0, 7.2, 7.3, 7.8, 7.3, 7.2, 7.3, 7.6, 7.0, 7.4], avg: 7.2 },
  { name: "Kolara Staff Male", scores: [8.5, null, null, 8.3, 8.0, 8.6, 8.0, 8.8, 8.1, 8.8], avg: 8.4 },
  { name: "Foundation Moharli", scores: [8.0, null, 9.3, 8.0, 8.3, 8.8, 7.9, 7.9, 9.0, 8.9], avg: 8.7 },
];

function NeuRing({ value = 7.57, max = 10, size = 132, thickness = 16, accent = "#1f9aa5" }) {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, Math.max(0, value / max));
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--neu-track)"
          strokeWidth={thickness}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={accent}
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-extrabold tracking-tight tabular-nums" style={{ color: "var(--neu-text)" }}>
          {value.toFixed(2)}
        </span>
        <span className="text-[11px] font-semibold opacity-60">of {max}.0</span>
      </div>
    </div>
  );
}

export default function TestClientDashboardPage() {
  const [tone, setTone] = useState("light");
  const [trendMode, setTrendMode] = useState("cleanings");

  const themeVars = useMemo(() => {
    if (tone === "dark") {
      return {
        "--neu-bg": "#1e2228",
        "--neu-surface": "#232830",
        "--neu-shadow-dark": "rgba(10, 12, 16, 0.72)",
        "--neu-shadow-light": "rgba(56, 63, 75, 0.35)",
        "--neu-text": "#eef2f6",
        "--neu-muted": "#9aa4b2",
        "--neu-track": "rgba(255,255,255,0.08)",
        "--neu-border": "rgba(255,255,255,0.06)",
      };
    }
    return {
      "--neu-bg": "#e5e8ec",
      "--neu-surface": "#e7eaee",
      "--neu-shadow-dark": "rgba(163, 174, 190, 0.62)",
      "--neu-shadow-light": "rgba(255, 255, 255, 0.92)",
      "--neu-text": "#1c2430",
      "--neu-muted": "#5d6878",
      "--neu-track": "rgba(163, 174, 190, 0.28)",
      "--neu-border": "rgba(255, 255, 255, 0.55)",
    };
  }, [tone]);

  const trendValues = TREND_DAYS.map((d) => (trendMode === "cleanings" ? d.cleanings : d.avgScore));
  const trendMin = Math.min(...trendValues) * 0.88;
  const trendMax = Math.max(...trendValues) * 1.08;
  const svgW = 680;
  const svgH = 190;

  const points = trendValues.map((v, i) => {
    const x = 16 + (i / (trendValues.length - 1)) * (svgW - 32);
    const y = svgH - 22 - ((v - trendMin) / Math.max(0.001, trendMax - trendMin)) * (svgH - 42);
    return { x, y, v, label: TREND_DAYS[i].label };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${svgH - 18} L ${points[0].x.toFixed(1)} ${svgH - 18} Z`;

  const heatColor = (score) => {
    if (score === null) return { bg: "var(--neu-track)", fg: "var(--neu-muted)" };
    if (score >= 9) return { bg: "rgba(16, 185, 129, 0.22)", fg: "#047857" };
    if (score >= 7) return { bg: "rgba(47, 116, 192, 0.20)", fg: "#1d4ed8" };
    if (score >= 5) return { bg: "rgba(208, 138, 44, 0.22)", fg: "#b45309" };
    return { bg: "rgba(192, 40, 47, 0.20)", fg: "#b91c1c" };
  };

  return (
    <div
      style={{
        ...themeVars,
        background: "var(--neu-bg)",
        color: "var(--neu-text)",
        fontFeatureSettings: "'tnum' 1, 'cv11' 1",
      }}
      className="min-h-screen p-4 sm:p-6 transition-colors duration-300"
    >
      <style jsx>{`
        .neu-slab {
          background: var(--neu-surface);
          border-radius: 22px;
          border: 1px solid var(--neu-border);
          box-shadow: 7px 7px 16px var(--neu-shadow-dark),
            -7px -7px 16px var(--neu-shadow-light);
        }
        .neu-inset {
          background: var(--neu-bg);
          border-radius: 14px;
          box-shadow: inset 3px 3px 7px var(--neu-shadow-dark),
            inset -3px -3px 7px var(--neu-shadow-light);
        }
        .neu-pill {
          background: var(--neu-surface);
          border-radius: 9999px;
          border: 1px solid var(--neu-border);
          box-shadow: 3px 3px 7px var(--neu-shadow-dark),
            -3px -3px 7px var(--neu-shadow-light);
        }
      `}</style>

      <div className="max-w-[1440px] mx-auto space-y-5">
        {/* TOP BAR */}
        <div className="neu-slab px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="neu-pill px-3 py-1 inline-flex items-center gap-2 text-xs font-bold text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              SLA Management Active
            </span>
            <span className="text-xs font-semibold" style={{ color: "var(--neu-muted)" }}>
              Tadoba National Park Core Chandrapur · Pass Threshold{" "}
              <strong style={{ color: "var(--neu-text)" }}>7.0 / 10</strong> · Max Retries{" "}
              <strong style={{ color: "var(--neu-text)" }}>2</strong>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="neu-pill px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2f74c0]">
              Test UI Preview
            </span>
            <button
              type="button"
              onClick={() => setTone((t) => (t === "light" ? "dark" : "light"))}
              className="neu-pill px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer"
            >
              {tone === "light" ? <Moon size={14} /> : <Sun size={14} />}
              {tone === "light" ? "Dark Slab" : "White Slab"}
            </button>
          </div>
        </div>

        {/* 4 KPI SLABS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: "Total Toilets",
              value: "29",
              delta: "+8% vs last week",
              accent: "#2f74c0",
              icon: MapPin,
              spark: [18, 20, 22, 24, 25, 27, 29],
            },
            {
              title: "Ongoing Tasks",
              value: "1",
              delta: "Active right now",
              accent: "#1f9aa5",
              icon: ClipboardList,
              spark: [4, 3, 5, 2, 3, 2, 1],
            },
            {
              title: "Completed Tasks",
              value: "10",
              delta: "+25% vs last week",
              accent: "#5fa24f",
              icon: CheckCircle2,
              spark: [5, 7, 6, 8, 9, 8, 10],
            },
            {
              title: "Total Cleaners",
              value: "23",
              delta: "+9% on roster",
              accent: "#8a5cc9",
              icon: UserCheck,
              spark: [17, 18, 19, 20, 21, 22, 23],
            },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.title} className="neu-slab p-5 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--neu-muted)" }}>
                    {k.title}
                  </span>
                  <div
                    className="neu-inset w-9 h-9 flex items-center justify-center"
                    style={{ color: k.accent }}
                  >
                    <Icon size={17} />
                  </div>
                </div>
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <div className="text-3xl font-extrabold tracking-tight tabular-nums leading-none">
                      {k.value}
                    </div>
                    <div className="text-[11px] font-semibold mt-1.5" style={{ color: k.accent }}>
                      {k.delta}
                    </div>
                  </div>
                  <div className="flex items-end gap-1 h-8">
                    {k.spark.map((s, idx) => (
                      <span
                        key={idx}
                        className="w-1.5 rounded-full"
                        style={{
                          height: `${Math.max(20, (s / Math.max(...k.spark)) * 100)}%`,
                          background: idx === k.spark.length - 1 ? k.accent : "var(--neu-track)",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ROW 2: TREND + TODAY GOAL */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Trend Chart Slab */}
          <div className="neu-slab p-5 lg:col-span-7 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                  <TrendingUp size={17} className="text-[#2f74c0]" />
                  {trendMode === "cleanings" ? "Cleaning Tasks Trend" : "Daily Hygiene Score"}
                </h2>
                <p className="text-xs" style={{ color: "var(--neu-muted)" }}>
                  Last 14 days · by day
                </p>
              </div>
              <div className="neu-inset p-1 inline-flex gap-1">
                {[
                  { id: "cleanings", label: "Cleanings" },
                  { id: "score", label: "Avg Score" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTrendMode(opt.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      trendMode === opt.id ? "neu-pill text-[#2f74c0]" : "opacity-65"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="neu-inset p-3 overflow-hidden">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-48">
                <defs>
                  <linearGradient id="neuAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={trendMode === "cleanings" ? "#2f74c0" : "#1f9aa5"} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={trendMode === "cleanings" ? "#2f74c0" : "#1f9aa5"} stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                <path d={areaPath} fill="url(#neuAreaGrad)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke={trendMode === "cleanings" ? "#2f74c0" : "#1f9aa5"}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {points.map((p, i) => (
                  <g key={i}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="3.5"
                      fill="var(--neu-surface)"
                      stroke={trendMode === "cleanings" ? "#2f74c0" : "#1f9aa5"}
                      strokeWidth="2"
                    />
                    {i % 2 === 0 && (
                      <text
                        x={p.x}
                        y={svgH - 4}
                        textAnchor="middle"
                        fontSize="10"
                        fill="var(--neu-muted)"
                      >
                        {p.label}
                      </text>
                    )}
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Today Cleanliness Ring Slab */}
          <div className="neu-slab p-5 lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                  <Sparkles size={17} className="text-[#1f9aa5]" />
                  Today&apos;s Hygiene Pulse
                </h2>
                <p className="text-xs" style={{ color: "var(--neu-muted)" }}>
                  Daily score vs SLA target
                </p>
              </div>
              <span className="neu-pill px-3 py-1 text-[11px] font-bold text-emerald-700 inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Good
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-5">
              <NeuRing value={7.57} max={10} />
              <div className="flex-1 w-full space-y-2.5 text-xs">
                {[
                  { label: "Overall Score", val: "4.55 / 10", color: "#c94a86" },
                  { label: "Daily Coverage", val: "10 / 29 (34%)", color: "#2f74c0" },
                  { label: "SLA Passed", val: "60% (6 tasks)", color: "#5fa24f" },
                  { label: "User Rating", val: "7.1 / 10 (4 today)", color: "#d08a2c" },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2" style={{ color: "var(--neu-muted)" }}>
                      <span className="w-2 h-2 rounded-full" style={{ background: row.color }} />
                      {row.label}
                    </span>
                    <span className="font-bold tabular-nums">{row.val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Hourly Mini Bars */}
            <div className="neu-inset px-3 py-2.5 flex items-end gap-1.5 h-16">
              {HOURLY_ACTIVITY.map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-md transition-all"
                  style={{
                    height: `${(h / 15) * 100}%`,
                    background: i >= 10 ? "#1f9aa5" : "#2f74c0",
                    opacity: 0.75 + (i / HOURLY_ACTIVITY.length) * 0.25,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* ROW 3: TOP WASHROOMS + PENDING CLEANING + LIVE FEED */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Top 5 Washrooms */}
          <div className="neu-slab p-5 lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase tracking-wide flex items-center gap-2">
                <Star size={15} className="text-[#d08a2c]" />
                Top Rated Washrooms
              </h3>
              <span className="text-xs font-bold text-[#2f74c0]">Curr / Avg</span>
            </div>
            <div className="space-y-3">
              {TOP_WASHROOMS.map((w, idx) => (
                <div key={w.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="truncate pr-2">
                      {idx + 1}. {w.name}
                    </span>
                    <span className="tabular-nums font-bold">
                      {w.score.toFixed(1)}{" "}
                      <span className="opacity-55 font-normal">/ {w.avg.toFixed(1)}</span>
                    </span>
                  </div>
                  <div className="neu-inset h-2.5 overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(w.score / 10) * 100}%`,
                        background: "linear-gradient(90deg, #2f74c0, #1f9aa5)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Cleaning Today */}
          <div className="neu-slab p-5 lg:col-span-3 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase tracking-wide flex items-center gap-2">
                <AlertTriangle size={15} className="text-[#d08a2c]" />
                Pending (19)
              </h3>
              <span className="text-[11px] font-bold text-[#c0282f]">Attention</span>
            </div>
            <div className="space-y-2.5">
              {PENDING_LOCATIONS.map((p) => (
                <div key={p.name} className="neu-inset p-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold truncate">{p.name}</span>
                  <span className="text-[10px] font-bold text-[#c0282f] shrink-0">{p.status}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Activity Feed */}
          <div className="neu-slab p-5 lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase tracking-wide flex items-center gap-2">
                <Activity size={15} className="text-[#5fa24f]" />
                Live Activity Feed
              </h3>
              <span className="neu-pill px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">Today</span>
            </div>
            <div className="space-y-2.5">
              {LIVE_FEED.map((f) => (
                <div key={f.cleaner} className="neu-inset p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{f.cleaner}</div>
                    <div className="text-[11px] truncate" style={{ color: "var(--neu-muted)" }}>
                      {f.location} · <Clock size={10} className="inline" /> {f.time}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="neu-pill px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <ShieldCheck size={10} className="inline mr-0.5" />
                      {f.sla}
                    </span>
                    <span className="neu-pill px-2 py-0.5 text-xs font-extrabold text-[#1f9aa5]">
                      {f.score}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ROW 4: HYGIENE HEATMAP + QUICK ACTIONS */}
        <div className="neu-slab p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wide">
              Hygiene Performance Heatmap (Last 10 Days)
            </h3>
            <div className="flex flex-wrap gap-3 text-[11px] font-semibold" style={{ color: "var(--neu-muted)" }}>
              <span>● Excellent (9–10)</span>
              <span>● Good (7–8.9)</span>
              <span>● Average (5–6.9)</span>
              <span>● Poor (&lt;5)</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[680px]">
              <thead>
                <tr style={{ color: "var(--neu-muted)" }}>
                  <th className="text-left py-2 pr-3 font-bold">Washroom</th>
                  {["28", "27", "26", "25", "24", "23", "22", "21", "20", "19"].map((d) => (
                    <th key={d} className="text-center py-2 px-1 font-bold">{d} Dec</th>
                  ))}
                  <th className="text-right py-2 pl-3 font-bold">Avg</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--neu-track)" }}>
                {HEATMAP_ROWS.map((row) => (
                  <tr key={row.name}>
                    <td className="py-2 pr-3 font-semibold">{row.name}</td>
                    {row.scores.map((sc, idx) => {
                      const c = heatColor(sc);
                      return (
                        <td key={idx} className="p-1 text-center">
                          <span
                            className="inline-block w-10 py-1 rounded-lg font-bold tabular-nums"
                            style={{ background: c.bg, color: c.fg }}
                          >
                            {sc === null ? "–" : sc.toFixed(1)}
                          </span>
                        </td>
                      );
                    })}
                    <td className="py-2 pl-3 text-right font-extrabold tabular-nums">{row.avg.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="neu-slab px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-extrabold uppercase tracking-wide">Quick Actions</div>
            <div className="text-xs" style={{ color: "var(--neu-muted)" }}>
              Soft-neumorphic white test preview at /clientDashboard
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="neu-pill px-4 py-2 text-xs font-bold text-[#2f74c0] inline-flex items-center gap-1.5 cursor-pointer">
              <Plus size={14} /> Add Washroom
            </button>
            <button type="button" className="neu-pill px-4 py-2 text-xs font-bold text-[#1f9aa5] inline-flex items-center gap-1.5 cursor-pointer">
              <UserPlus size={14} /> Assign Cleaner
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
