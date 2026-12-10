"use client";

import React from "react";

const fmt = (v) =>
  `₹${Number(v || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function DeductionWaterfallChart({ waterfall }) {
  if (!waterfall) return null;

  const base = Math.max(waterfall.totalBilled || 1, 1);

  const steps = [
    {
      label: "Gross Billed",
      amount: waterfall.totalBilled,
      type: "base",
      barColor: "bg-slate-700",
      textColor: "text-slate-900",
    },
    {
      label: "(-) Stopped Washrooms (0%)",
      amount: -waterfall.stoppedDeduction,
      type: "deduction",
      barColor: "bg-orange-500",
      textColor: "text-orange-700",
    },
    {
      label: "(-) Cleaned < 50% (Pro-Rata)",
      amount: -waterfall.prorataDeduction,
      type: "deduction",
      barColor: "bg-slate-400",
      textColor: "text-slate-700",
    },
    {
      label: "(-) Missed Days (50%–94%)",
      amount: -waterfall.missedDaysDeduction,
      type: "deduction",
      barColor: "bg-amber-500",
      textColor: "text-amber-700",
    },
    {
      label: "(-) Low Hygiene Score (<7.0)",
      amount: -waterfall.lowScoreDeduction,
      type: "deduction",
      barColor: "bg-rose-500",
      textColor: "text-rose-700",
    },
    {
      label: "(+) Score Incentives (>=8.0)",
      amount: waterfall.scoreIncentives,
      type: "gain",
      barColor: "bg-emerald-500",
      textColor: "text-emerald-700",
    },
    {
      label: "(=) Net Payable",
      amount: waterfall.netPayable,
      type: "final",
      barColor: "bg-indigo-600",
      textColor: "text-indigo-700",
    },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Deduction & Incentive Waterfall
          </h3>
          <p className="text-xs text-slate-500">
            Bridge from gross contract/shadow billed to final net contractor payout
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {steps.map((s) => {
          const widthPct = Math.min(100, Math.max(2, (Math.abs(s.amount) / base) * 100));
          const displayVal =
            s.type === "deduction"
              ? `-${fmt(Math.abs(s.amount))}`
              : s.type === "gain"
                ? `+${fmt(s.amount)}`
                : fmt(s.amount);

          return (
            <div key={s.label} className="grid grid-cols-12 items-center gap-3 text-sm">
              <div className="col-span-5 sm:col-span-4 font-medium text-slate-700 truncate">
                {s.label}
              </div>
              <div className="col-span-4 sm:col-span-6 h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${s.barColor} transition-all`}
                  style={{ width: `${s.amount === 0 ? 0 : widthPct}%` }}
                />
              </div>
              <div className={`col-span-3 sm:col-span-2 text-right font-semibold ${s.textColor}`}>
                {displayVal}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
