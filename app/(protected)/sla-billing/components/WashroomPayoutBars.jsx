"use client";

import React, { useMemo, useState } from "react";
import { Search, ArrowUpDown } from "lucide-react";

export default function WashroomPayoutBars({ lineItems = [] }) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("payout_desc");
  const [search, setSearch] = useState("");

  const counts = useMemo(() => {
    let normal = 0;
    let proRata = 0;
    let stopped = 0;
    for (const item of lineItems) {
      if (item.freq_rule_type === "STOPPED") stopped += 1;
      else if (item.freq_rule_type === "PRO_RATA") proRata += 1;
      else normal += 1;
    }
    return { all: lineItems.length, normal, proRata, stopped };
  }, [lineItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = lineItems.filter((item) => {
      if (statusFilter === "STOPPED" && item.freq_rule_type !== "STOPPED") return false;
      if (statusFilter === "PRO_RATA" && item.freq_rule_type !== "PRO_RATA") return false;
      if (
        statusFilter === "NORMAL" &&
        (item.freq_rule_type === "STOPPED" || item.freq_rule_type === "PRO_RATA")
      ) {
        return false;
      }
      if (q && !(item.location_name || "").toLowerCase().includes(q)) return false;
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "payout_desc") {
        return Number(b.final_payable_pct || 0) - Number(a.final_payable_pct || 0);
      }
      if (sortBy === "payout_asc") {
        return Number(a.final_payable_pct || 0) - Number(b.final_payable_pct || 0);
      }
      return (a.location_name || "").localeCompare(b.location_name || "");
    });
  }, [lineItems, statusFilter, sortBy, search]);

  if (!lineItems.length) return null;

  const filterChips = [
    { key: "ALL", label: `All (${counts.all})`, dot: null },
    { key: "NORMAL", label: `Normal (${counts.normal})`, dot: "bg-violet-600" },
    { key: "PRO_RATA", label: `Paid by Days (${counts.proRata})`, dot: "bg-slate-400" },
    { key: "STOPPED", label: `Not Cleaned (${counts.stopped})`, dot: "bg-orange-500" },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Washroom Payout Bar Breakdown
          </h3>
          <p className="text-xs text-slate-500">
            Color-coded by rule: Violet = Normal Rules, Grey = Paid by Days (&lt;50%), Orange = Not Cleaned (₹0)
          </p>
        </div>
      </div>

      {/* Sensible Filter Chips + Search & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterChips.map((chip) => {
            const active = statusFilter === chip.key;
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => setStatusFilter(chip.key)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                  active
                    ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {chip.dot && <span className={`h-2 w-2 rounded-full ${chip.dot}`} />}
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search washroom..."
              className="w-36 sm:w-40 rounded-lg border border-slate-200 pl-7 pr-2.5 py-1 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
            />
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 bg-white">
            <ArrowUpDown className="h-3 w-3 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort washrooms"
              className="text-xs font-medium text-slate-700 bg-transparent focus:outline-none"
            >
              <option value="payout_desc">Highest %</option>
              <option value="payout_asc">Lowest %</option>
              <option value="name_asc">Name (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
        {filteredItems.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No washrooms match the selected filter.
          </div>
        ) : (
          filteredItems.map((item) => {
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
                <div className="col-span-4 sm:col-span-5 h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${barColor} transition-all`}
                    style={{ width: `${isStopped ? 100 : widthPct}%`, opacity: isStopped ? 0.35 : 1 }}
                  />
                </div>
                <div className="col-span-3 text-right font-semibold text-slate-800 whitespace-nowrap">
                  <span className="text-[11px] font-normal text-slate-400 mr-1.5">
                    {item.days_cleaned}/{item.required_days}d
                  </span>
                  {item.final_payable_pct}%
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
