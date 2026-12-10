"use client";

import React from "react";

export default function WashroomPayoutBars({ lineItems = [] }) {
  if (!lineItems.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Washroom Payout Bar Breakdown
          </h3>
          <p className="text-xs text-slate-500">
            Color-coded by SLA rule: Violet = Regular Rules, Grey = Pro-Rata (&lt;50%), Orange = Stopped
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-600" /> Regular
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Pro-Rata (&lt;50%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500" /> Stopped
          </span>
        </div>
      </div>

      <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
        {lineItems.map((item) => {
          const isStopped = item.freq_rule_type === "STOPPED";
          const isProRata = item.freq_rule_type === "PRO_RATA";
          const barColor = isStopped
            ? "bg-orange-500"
            : isProRata
              ? "bg-slate-400"
              : "bg-violet-600";
          const widthPct = Math.min(100, Math.max(0, item.final_payable_pct));

          return (
            <div key={item.location_id} className="grid grid-cols-12 items-center gap-3 text-xs">
              <div className="col-span-5 sm:col-span-4 font-medium text-slate-800 truncate" title={item.location_name}>
                {item.location_name}
              </div>
              <div className="col-span-5 sm:col-span-6 h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${barColor} transition-all`}
                  style={{ width: `${isStopped ? 100 : widthPct}%`, opacity: isStopped ? 0.35 : 1 }}
                />
              </div>
              <div className="col-span-2 text-right font-semibold text-slate-800">
                {item.final_payable_pct}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
