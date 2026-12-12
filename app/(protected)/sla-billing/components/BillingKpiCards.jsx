"use client";

import React from "react";
import { IndianRupee, TrendingDown, AlertOctagon, Sparkles } from "lucide-react";

const fmt = (v) =>
  `₹${Number(v || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function BillingKpiCards({ kpis }) {
  if (!kpis) return null;

  const cards = [
    {
      label: "Net Payable",
      value: fmt(kpis.netPayable),
      sub: `${kpis.payablePct}% of ${fmt(kpis.totalBilled)} billed`,
      icon: IndianRupee,
      accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
    },
    {
      label: "Total Deducted",
      value: fmt(kpis.totalDeducted),
      sub: `${kpis.deductedPct}% deducted across washrooms`,
      icon: TrendingDown,
      accent: "text-rose-700 bg-rose-50 border-rose-200",
    },
    {
      label: "Cleaning Stopped",
      value: `${kpis.stoppedCount} / ${kpis.totalWashroomsCount}`,
      sub: `${kpis.proRataCount} washroom(s) paid by days cleaned (<50%)`,
      icon: AlertOctagon,
      accent: "text-amber-700 bg-amber-50 border-amber-200",
    },
    {
      label: "Active Avg Hygiene Score",
      value: kpis.avgHygieneScore !== null ? `${kpis.avgHygieneScore} / 10` : "N/A",
      sub: `${kpis.activeWashroomsCount} active washroom(s) scored`,
      icon: Sparkles,
      accent: "text-indigo-700 bg-indigo-50 border-indigo-200",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex items-start justify-between gap-3"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {c.label}
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{c.value}</p>
              <p className="mt-1 text-xs text-slate-500">{c.sub}</p>
            </div>
            <div className={`rounded-lg border p-2 ${c.accent}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
