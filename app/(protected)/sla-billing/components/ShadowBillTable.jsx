"use client";

import React from "react";

const fmt = (v) =>
  `₹${Number(v || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const RULE_BADGE = {
  FULL_COMPLIANCE: "bg-emerald-100 text-emerald-800",
  MINOR_MISSED: "bg-amber-100 text-amber-800",
  MODERATE_MISSED: "bg-yellow-100 text-yellow-800",
  PRO_RATA: "bg-slate-200 text-slate-800",
  STOPPED: "bg-orange-100 text-orange-800",
};

const RULE_LABEL = {
  FULL_COMPLIANCE: "Full Pay",
  MINOR_MISSED: "Minor Miss",
  MODERATE_MISSED: "Moderate Miss",
  PRO_RATA: "Paid by Days",
  STOPPED: "Not Cleaned",
};

export default function ShadowBillTable({ lineItems = [] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Per-Washroom Payout Breakdown
          </h3>
          <p className="text-xs text-slate-500">
            Shows how Hygiene Score and Cleaning Days affect each washroom&apos;s final payout
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="text-left px-4 py-3">Washroom</th>
              <th className="text-right px-3 py-3">Days Cleaned</th>
              <th className="text-right px-3 py-3">Freq %</th>
              <th className="text-right px-3 py-3">Avg Score</th>
              <th className="text-right px-3 py-3">Score Payout %</th>
              <th className="text-left px-3 py-3">Cleaning Status</th>
              <th className="text-right px-3 py-3">Billed</th>
              <th className="text-right px-3 py-3">Payable %</th>
              <th className="text-right px-4 py-3">Net Payable</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {lineItems.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                  No accessible washrooms found for the selected company and filters.
                </td>
              </tr>
            ) : (
              lineItems.map((item) => (
                <tr key={item.location_id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {item.location_name}
                    </div>
                    {item.zone_name && (
                      <div className="text-xs text-slate-500">{item.zone_name}</div>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right text-slate-700">
                    {item.days_cleaned} / {item.required_days}
                    {item.excluded_days > 0 && (
                      <span className="block text-[11px] text-amber-600">
                        ({item.excluded_days} excl.)
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right font-medium text-slate-800">
                    {item.frequency_pct}%
                  </td>
                  <td className="px-3 py-3 text-right font-medium text-slate-800">
                    {item.avg_score !== null ? item.avg_score : "–"}
                  </td>
                  <td className="px-3 py-3 text-right text-slate-700">
                    {item.score_band_pct}%
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        RULE_BADGE[item.freq_rule_type] || "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {RULE_LABEL[item.freq_rule_type] || item.freq_rule_type}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right text-slate-700">
                    {fmt(item.allocated_budget)}
                  </td>
                  <td className="px-3 py-3 text-right font-semibold text-indigo-700">
                    {item.final_payable_pct}%
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">
                    {fmt(item.payable_amount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
