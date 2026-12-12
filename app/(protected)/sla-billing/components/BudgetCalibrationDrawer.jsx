"use client";

import React, { useState } from "react";
import { X, Sliders, Save, Scale, Plus, Trash2, RotateCcw } from "lucide-react";

const MODES = [
  { value: "PER_WASHROOM", label: "Per Washroom (Equal Split)" },
  { value: "PER_SEAT_FIXTURE", label: "Per WC / Seat" },
  { value: "PER_SQFT", label: "Per Sq. Ft / Sq. Metre" },
  { value: "PER_BLOCK", label: "Per Block / Zone" },
  { value: "LUMP_SUM", label: "Facility Lump Sum" },
];

export const DEFAULT_SCORE_BANDS = [
  { minScore: 8.0, payoutPct: 105, tier: "Excellent (Gain)" },
  { minScore: 7.0, payoutPct: 100, tier: "Good (Pass)" },
  { minScore: 6.0, payoutPct: 90, tier: "Average" },
  { minScore: 0, payoutPct: 80, tier: "Poor" },
];

export const DEFAULT_FREQUENCY_BANDS = {
  fullMinPct: 95,
  minorMinPct: 80,
  minorDeductionPct: 5,
  moderateMinPct: 50,
  moderateDeductionPct: 10,
  proRataCutoffPct: 50,
};

export const BREACH_RULE_TYPES = [
  {
    value: "SLA_SCORE_BREACH",
    label: "SLA Score Breach (Per Low-Score Review)",
    defaultThreshold: 5.0,
    thresholdLabel: "Min Score (< triggers)",
  },
  {
    value: "SLA_ESCALATION_BREACH",
    label: "SLA Escalation Breach (Per Escalation)",
    defaultThreshold: 2,
    thresholdLabel: "Min Escalation Level",
  },
  {
    value: "CONSECUTIVE_MISSED_DAYS",
    label: "Consecutive Missed Days",
    defaultThreshold: 3,
    thresholdLabel: "Consecutive Days",
  },
  {
    value: "RESPONSE_TIME_BREACH",
    label: "SOS Response Time Breach (Minutes)",
    defaultThreshold: 30,
    thresholdLabel: "Max Response (Mins)",
  },
  {
    value: "VERIFICATION_BREACH",
    label: "Missing Photo / QR Verification",
    defaultThreshold: 1,
    thresholdLabel: "Unverified Count",
  },
];

export default function BudgetCalibrationDrawer({
  isOpen,
  initialTab = "budgets",
  onClose,
  companyId,
  facilityCompanyId,
  contract,
  lineItems = [],
  onSaveContract,
  isSaving,
}) {
  const [activeTab, setActiveTab] = useState(initialTab || "budgets");
  const [name, setName] = useState(
    contract?.name || "Facility Monthly SLA Contract",
  );
  const [allocationMode, setAllocationMode] = useState(
    contract?.allocation_mode || "PER_WASHROOM",
  );
  const [budgetInputMode, setBudgetInputMode] = useState(() => {
    const hasManual = (contract?.budget_allocations || []).some(
      (a) => a.manual_budget !== null && a.manual_budget !== undefined,
    );
    return hasManual ? "manual" : "auto";
  });
  const [budgetCycle, setBudgetCycle] = useState(() =>
    contract?.frequency_bands?.budget_cycle === "YEARLY" ? "YEARLY" : "MONTHLY",
  );
  const [totalBudget, setTotalBudget] = useState(() => {
    const baseMonthly =
      contract?.total_monthly_budget !== undefined
        ? Number(contract.total_monthly_budget)
        : 30000;
    const isYearly = contract?.frequency_bands?.budget_cycle === "YEARLY";
    return String(isYearly ? Number((baseMonthly * 12).toFixed(2)) : baseMonthly);
  });
  const [isShadowMode, setIsShadowMode] = useState(
    Boolean(contract?.is_shadow_mode),
  );
  const [capAt100, setCapAt100] = useState(
    Boolean(contract?.cap_at_100_percent),
  );
  const [requireCompletedForScore, setRequireCompletedForScore] = useState(
    contract?.require_completed_for_score !== undefined
      ? Boolean(contract.require_completed_for_score)
      : true,
  );
  const [scoreBands, setScoreBands] = useState(() =>
    Array.isArray(contract?.score_bands) && contract.score_bands.length > 0
      ? contract.score_bands.map((b) => ({ ...b }))
      : DEFAULT_SCORE_BANDS.map((b) => ({ ...b })),
  );
  const [frequencyBands, setFrequencyBands] = useState(() =>
    contract?.frequency_bands && typeof contract.frequency_bands === "object"
      ? { ...DEFAULT_FREQUENCY_BANDS, ...contract.frequency_bands }
      : { ...DEFAULT_FREQUENCY_BANDS },
  );
  const [breachRules, setBreachRules] = useState(() =>
    Array.isArray(contract?.breach_rules)
      ? contract.breach_rules.map((r) => ({ ...r }))
      : [],
  );
  const [overrides, setOverrides] = useState(() => {
    const existingAllocs = new Map(
      (contract?.budget_allocations || []).map((a) => [
        String(a.location_id),
        a,
      ]),
    );
    const isYearlyInit = contract?.frequency_bands?.budget_cycle === "YEARLY";
    const initial = {};
    for (const item of lineItems) {
      const existing = existingAllocs.get(String(item.location_id));
      const rawManual = existing?.manual_budget;
      const displayManual =
        rawManual !== null && rawManual !== undefined
          ? String(
              isYearlyInit
                ? Number((Number(rawManual) * 12).toFixed(2))
                : rawManual,
            )
          : "";
      initial[item.location_id] = {
        manual_budget: displayManual,
        seat_count: existing?.seat_count ?? item.seat_count ?? 1,
        urinal_count: existing?.urinal_count ?? item.urinal_count ?? 0,
        area_sqft: existing?.area_sqft ?? item.area_sqft ?? "",
        block_name: existing?.block_name ?? item.block_name ?? "",
      };
    }
    return initial;
  });

  if (!isOpen) return null;

  const updateLoc = (locId, field, value) => {
    setOverrides((prev) => ({
      ...prev,
      [locId]: { ...(prev[locId] || {}), [field]: value },
    }));
  };

  const updateScoreBand = (idx, field, value) => {
    setScoreBands((prev) =>
      prev.map((band, i) =>
        i === idx
          ? {
              ...band,
              [field]:
                field === "tier" ? value : value === "" ? "" : Number(value),
            }
          : band,
      ),
    );
  };

  const addScoreBand = () => {
    setScoreBands((prev) => [
      ...prev,
      { minScore: 5.0, payoutPct: 85, tier: "Custom Tier" },
    ]);
  };

  const removeScoreBand = (idx) => {
    if (scoreBands.length <= 1) return;
    setScoreBands((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateFreqField = (field, value) => {
    setFrequencyBands((prev) => ({
      ...prev,
      [field]: value === "" ? "" : Number(value),
    }));
  };

  const addBreachRule = () => {
    const def = BREACH_RULE_TYPES[0];
    setBreachRules((prev) => [
      ...prev,
      {
        id: `rule_${Date.now()}_${prev.length}`,
        rule_type: def.value,
        label: def.label,
        enabled: true,
        threshold: def.defaultThreshold,
        deduction_mode: "FIXED_RS",
        deduction_value: 50,
        max_cap_pct: 20,
      },
    ]);
  };

  const updateBreachRule = (idx, field, value) => {
    setBreachRules((prev) =>
      prev.map((rule, i) => {
        if (i !== idx) return rule;
        if (field === "rule_type") {
          const meta = BREACH_RULE_TYPES.find((t) => t.value === value);
          return {
            ...rule,
            rule_type: value,
            label: meta?.label || value,
            threshold: meta?.defaultThreshold ?? rule.threshold,
          };
        }
        return {
          ...rule,
          [field]:
            field === "enabled" ||
            field === "label" ||
            field === "deduction_mode"
              ? value
              : value === ""
                ? ""
                : Number(value),
        };
      }),
    );
  };

  const removeBreachRule = (idx) => {
    setBreachRules((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleResetDefaults = () => {
    setScoreBands(DEFAULT_SCORE_BANDS.map((b) => ({ ...b })));
    setFrequencyBands({ ...DEFAULT_FREQUENCY_BANDS });
    setRequireCompletedForScore(true);
  };

  const manualStats = lineItems.reduce(
    (acc, item) => {
      const raw = overrides[item.location_id]?.manual_budget;
      if (raw !== "" && raw !== null && raw !== undefined && !isNaN(Number(raw))) {
        acc.count += 1;
        acc.sum += Number(raw);
      }
      return acc;
    },
    { count: 0, sum: 0 },
  );

  const effectiveTotalBudget =
    budgetInputMode === "manual" ? manualStats.sum : Number(totalBudget || 0);

  const monthlyEquivalentTotal =
    budgetCycle === "YEARLY" ? effectiveTotalBudget / 12 : effectiveTotalBudget;

  const autoPerWashroomEstimate =
    lineItems.length > 0 ? effectiveTotalBudget / lineItems.length : 0;

  const handleBudgetCycleChange = (nextCycle) => {
    if (nextCycle === budgetCycle) return;
    const factor = nextCycle === "YEARLY" ? 12 : 1 / 12;
    setTotalBudget((prev) => {
      if (prev === "" || isNaN(Number(prev))) return prev;
      return String(Number((Number(prev) * factor).toFixed(2)));
    });
    setOverrides((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((locId) => {
        const mb = next[locId]?.manual_budget;
        if (mb !== "" && mb !== null && mb !== undefined && !isNaN(Number(mb))) {
          next[locId] = {
            ...next[locId],
            manual_budget: String(Number((Number(mb) * factor).toFixed(2))),
          };
        }
      });
      return next;
    });
    setBudgetCycle(nextCycle);
  };

  const handleClearManualBudgets = () => {
    setOverrides((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((locId) => {
        next[locId] = { ...next[locId], manual_budget: "" };
      });
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const divisor = budgetCycle === "YEARLY" ? 12 : 1;
    const overrideList = Object.entries(overrides).map(
      ([location_id, vals]) => ({
        location_id,
        manual_budget:
          budgetInputMode === "auto" || vals.manual_budget === ""
            ? null
            : Number((Number(vals.manual_budget) / divisor).toFixed(2)),
        seat_count: Number(vals.seat_count || 1),
        urinal_count: Number(vals.urinal_count || 0),
        area_sqft: vals.area_sqft === "" ? null : Number(vals.area_sqft),
        block_name: vals.block_name || null,
      }),
    );

    const normalizedScoreBands = scoreBands
      .map((b) => ({
        minScore: Number(b.minScore || 0),
        payoutPct: Number(b.payoutPct || 0),
        tier: String(b.tier || "").trim() || `>= ${b.minScore || 0}`,
      }))
      .sort((a, b) => b.minScore - a.minScore);

    const normalizedFreqBands = {
      fullMinPct: Number(frequencyBands.fullMinPct ?? 95),
      minorMinPct: Number(frequencyBands.minorMinPct ?? 80),
      minorDeductionPct: Number(frequencyBands.minorDeductionPct ?? 5),
      moderateMinPct: Number(frequencyBands.moderateMinPct ?? 50),
      moderateDeductionPct: Number(frequencyBands.moderateDeductionPct ?? 10),
      proRataCutoffPct: Number(frequencyBands.proRataCutoffPct ?? 50),
      budget_cycle: budgetCycle,
    };

    const normalizedBreachRules = breachRules.map((r) => ({
      id: r.id || `rule_${Date.now()}`,
      rule_type: r.rule_type || "SLA_SCORE_BREACH",
      label: String(r.label || "").trim() || r.rule_type,
      enabled: Boolean(r.enabled),
      threshold: Number(r.threshold || 0),
      deduction_mode: r.deduction_mode === "PERCENT_OF_BUDGET" ? "PERCENT_OF_BUDGET" : "FIXED_RS",
      deduction_value: Number(r.deduction_value || 0),
      max_cap_pct: r.max_cap_pct === "" || r.max_cap_pct === null ? null : Number(r.max_cap_pct),
    }));

    onSaveContract({
      id: contract?.id || undefined,
      company_id: companyId,
      facility_company_id: facilityCompanyId || null,
      name,
      allocation_mode: allocationMode,
      total_monthly_budget: Number((effectiveTotalBudget / divisor).toFixed(2)),
      is_shadow_mode: isShadowMode,
      cap_at_100_percent: capAt100,
      require_completed_for_score: requireCompletedForScore,
      score_bands: normalizedScoreBands,
      frequency_bands: normalizedFreqBands,
      breach_rules: normalizedBreachRules,
      overrides: overrideList,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            {activeTab === "rules" ? (
              <Scale className="h-5 w-5 text-indigo-600" />
            ) : (
              <Sliders className="h-5 w-5 text-indigo-600" />
            )}
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Contract, Budget &amp; SLA Rules
              </h2>
              <p className="text-xs text-slate-500">
                {contract
                  ? `Editing: ${contract.name}`
                  : "Create new SLA contract configuration"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 border-b border-slate-200 flex gap-4 bg-slate-50">
          <button
            type="button"
            onClick={() => setActiveTab("budgets")}
            className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "budgets"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <Sliders className="h-4 w-4" />
            Budget &amp; Washrooms
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("rules")}
            className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "rules"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <Scale className="h-4 w-4" />
            SLA Rules &amp; Bands
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-6"
        >
          {activeTab === "budgets" ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Contract Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Allocation Granularity
                  </label>
                  <select
                    value={allocationMode}
                    onChange={(e) => setAllocationMode(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {MODES.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-medium text-slate-700">
                      {budgetCycle === "YEARLY"
                        ? "Total Yearly Facility Budget (₹)"
                        : "Total Monthly Facility Budget (₹)"}
                    </label>
                    <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => handleBudgetCycleChange("MONTHLY")}
                        className={`px-2 py-0.5 rounded font-medium transition-colors ${
                          budgetCycle === "MONTHLY"
                            ? "bg-white text-indigo-700 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Monthly
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBudgetCycleChange("YEARLY")}
                        className={`px-2 py-0.5 rounded font-medium transition-colors ${
                          budgetCycle === "YEARLY"
                            ? "bg-white text-indigo-700 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Yearly
                      </button>
                    </div>
                  </div>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    disabled={isShadowMode || budgetInputMode === "manual"}
                    value={
                      budgetInputMode === "manual"
                        ? manualStats.sum.toFixed(2)
                        : totalBudget
                    }
                    onKeyDown={(e) => {
                      if (["e", "E", "+", "-"].includes(e.key)) e.preventDefault();
                    }}
                    onChange={(e) => setTotalBudget(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-700 font-semibold"
                  />

                  {budgetCycle === "YEARLY" && !isShadowMode && (
                    <p className="mt-1 text-[11px] font-medium text-emerald-700">
                      Monthly equivalent: ₹
                      {monthlyEquivalentTotal.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      / month (÷ 12)
                    </p>
                  )}

                  <div className="mt-2 inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setBudgetInputMode("auto")}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                        budgetInputMode === "auto"
                          ? "bg-white text-indigo-700 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Auto-Split Total
                    </button>
                    <button
                      type="button"
                      onClick={() => setBudgetInputMode("manual")}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                        budgetInputMode === "manual"
                          ? "bg-white text-indigo-700 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Per-Washroom Manual
                    </button>
                  </div>
                </div>

                <div className="flex flex-col justify-end gap-2.5 pb-1">
                  <label className="flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isShadowMode}
                      onChange={(e) => setIsShadowMode(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-indigo-600"
                    />
                    <span>
                      <span className="font-medium text-slate-800">
                        Test Mode (₹100 / washroom)
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        Simulate penalties using ₹100 per washroom instead of real contract budget
                      </span>
                    </span>
                  </label>
                  <label className="flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={capAt100}
                      onChange={(e) => setCapAt100(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-indigo-600"
                    />
                    <span>
                      <span className="font-medium text-slate-800">
                        No Extra Bonus (Max 100% Payout)
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        Payout stays capped at 100% even for high hygiene scores
                      </span>
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Washroom Budgets &amp; Weights ({lineItems.length})
                  </h3>
                  {budgetInputMode === "manual" ? (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 font-semibold">
                        Entered: {manualStats.count}/{lineItems.length} • Total: ₹
                        {manualStats.sum.toLocaleString("en-IN", {
                          maximumFractionDigits: 2,
                        })}
                      </span>
                      {manualStats.count > 0 && (
                        <button
                          type="button"
                          onClick={handleClearManualBudgets}
                          className="text-rose-600 hover:underline font-medium"
                        >
                          Clear All
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 font-medium">
                      Total ₹
                      {effectiveTotalBudget.toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}{" "}
                      will auto-split across {lineItems.length} washrooms
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mb-3">
                  {budgetInputMode === "manual"
                    ? "Enter each washroom's monthly amount below. Total Monthly Budget updates automatically from your entries."
                    : "Only Total Monthly Budget is used in Auto-Split mode. Switch to Per-Washroom Manual above to enter individual amounts."}
                </p>
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="text-left px-3 py-2">Washroom</th>
                        {allocationMode === "PER_SEAT_FIXTURE" && (
                          <th className="text-right px-2 py-2">WC / Seats</th>
                        )}
                        {allocationMode === "PER_SQFT" && (
                          <th className="text-right px-2 py-2">Area (sqft)</th>
                        )}
                        {allocationMode === "PER_BLOCK" && (
                          <th className="text-left px-2 py-2">Zone / Block</th>
                        )}
                        <th className="text-right px-3 py-2">
                          {budgetInputMode === "manual"
                            ? `Manual (${budgetCycle === "YEARLY" ? "₹/yr" : "₹/mo"})`
                            : `Auto Split (${budgetCycle === "YEARLY" ? "₹/yr" : "₹/mo"})`}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {lineItems.map((item) => {
                        const ov = overrides[item.location_id] || {};
                        return (
                          <tr key={item.location_id}>
                            <td className="px-3 py-2 font-medium text-slate-800">
                              {item.location_name}
                            </td>
                            {allocationMode === "PER_SEAT_FIXTURE" && (
                              <td className="px-2 py-1.5 text-right">
                                <input
                                  type="number"
                                  min="0"
                                  value={ov.seat_count ?? 1}
                                  onChange={(e) =>
                                    updateLoc(
                                      item.location_id,
                                      "seat_count",
                                      e.target.value,
                                    )
                                  }
                                  className="w-16 rounded border border-slate-300 px-1.5 py-1 text-right"
                                />
                              </td>
                            )}
                            {allocationMode === "PER_SQFT" && (
                              <td className="px-2 py-1.5 text-right">
                                <input
                                  type="number"
                                  min="0"
                                  placeholder="-"
                                  value={ov.area_sqft ?? ""}
                                  onChange={(e) =>
                                    updateLoc(
                                      item.location_id,
                                      "area_sqft",
                                      e.target.value,
                                    )
                                  }
                                  className="w-16 rounded border border-slate-300 px-1.5 py-1 text-right"
                                />
                              </td>
                            )}
                            {allocationMode === "PER_BLOCK" && (
                              <td className="px-2 py-1.5 text-slate-500">
                                {item.zone_name || item.location_type || "—"}
                              </td>
                            )}
                            <td className="px-3 py-1.5 text-right">
                              {budgetInputMode === "manual" ? (
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  placeholder="0"
                                  value={ov.manual_budget ?? ""}
                                  onKeyDown={(e) => {
                                    if (["e", "E", "+", "-"].includes(e.key)) {
                                      e.preventDefault();
                                    }
                                  }}
                                  onChange={(e) =>
                                    updateLoc(
                                      item.location_id,
                                      "manual_budget",
                                      e.target.value,
                                    )
                                  }
                                  className="w-24 rounded border border-slate-300 px-2 py-1 text-right"
                                />
                              ) : (
                                <span className="inline-block px-2 py-1 rounded bg-slate-50 text-slate-600 font-medium">
                                  {isShadowMode
                                    ? "₹100.00"
                                    : allocationMode === "PER_WASHROOM" ||
                                        allocationMode === "LUMP_SUM"
                                      ? `₹${autoPerWashroomEstimate.toFixed(2)}`
                                      : "Weighted Auto"}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* SLA Rules & Bands Tab */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Pillar 1: AI Hygiene Score Payout Bands
                  </h3>
                  <p className="text-xs text-slate-500">
                    Washrooms are matched against the highest Min Score they
                    achieve.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Defaults
                </button>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="text-left px-3 py-2">Tier Name</th>
                      <th className="text-right px-3 py-2">Min Score (0-10)</th>
                      <th className="text-right px-3 py-2">Payout (%)</th>
                      <th className="text-center px-2 py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scoreBands.map((band, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={band.tier}
                            onChange={(e) =>
                              updateScoreBand(idx, "tier", e.target.value)
                            }
                            className="w-full rounded border border-slate-300 px-2 py-1"
                            placeholder="e.g. Excellent"
                          />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <input
                            type="number"
                            min="0"
                            max="10"
                            step="0.1"
                            value={band.minScore}
                            onChange={(e) =>
                              updateScoreBand(idx, "minScore", e.target.value)
                            }
                            className="w-20 rounded border border-slate-300 px-2 py-1 text-right"
                          />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <input
                            type="number"
                            min="0"
                            max="200"
                            step="1"
                            value={band.payoutPct}
                            onChange={(e) =>
                              updateScoreBand(idx, "payoutPct", e.target.value)
                            }
                            className="w-20 rounded border border-slate-300 px-2 py-1 text-right"
                          />
                        </td>
                        <td className="px-2 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => removeScoreBand(idx)}
                            disabled={scoreBands.length <= 1}
                            className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-30"
                            title="Remove band"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="p-2.5 bg-slate-50 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={addScoreBand}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Score Tier
                  </button>
                </div>
              </div>

              {/* Pillar 2: Frequency Bands */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Pillar 2: Cleaning Frequency &amp; Missed-Day Rules
                  </h3>
                  <p className="text-xs text-slate-500">
                    Controls pay deductions when washrooms are cleaned on fewer
                    days than required (0 days cleaned = ₹0 payout).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Pay Min (%) — No Deduction
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={frequencyBands.fullMinPct}
                      onChange={(e) =>
                        updateFreqField("fullMinPct", e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Pay-Per-Day Cutoff (%) — Below this, pay only for days cleaned
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={frequencyBands.proRataCutoffPct}
                      onChange={(e) =>
                        updateFreqField("proRataCutoffPct", e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Minor Miss Min (%) — Small Deduction
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={frequencyBands.minorMinPct}
                      onChange={(e) =>
                        updateFreqField("minorMinPct", e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Minor Missed Deduction (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={frequencyBands.minorDeductionPct}
                      onChange={(e) =>
                        updateFreqField("minorDeductionPct", e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Moderate Miss Min (%) — Medium Deduction
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={frequencyBands.moderateMinPct}
                      onChange={(e) =>
                        updateFreqField("moderateMinPct", e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Moderate Missed Deduction (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={frequencyBands.moderateDeductionPct}
                      onChange={(e) =>
                        updateFreqField("moderateDeductionPct", e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Scoring Options */}
              <div className="pt-2 border-t border-slate-200 space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Evaluation Options
                </h3>
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requireCompletedForScore}
                    onChange={(e) =>
                      setRequireCompletedForScore(e.target.checked)
                    }
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  Only include completed cleanings when computing AI Hygiene
                  Score
                </label>
              </div>

              {/* Pillar 3: Additional SLA Breach & Operational Rules (Provision) */}
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Pillar 3: Additional Breach &amp; Operational Rules
                    </h3>
                    <p className="text-xs text-slate-500">
                      Provision to configure custom event-based deductions (e.g.,
                      SLA-breach penalties). Saved on the contract.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addBreachRule}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 text-xs font-medium text-indigo-700 hover:bg-indigo-100 shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Rule
                  </button>
                </div>

                {breachRules.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center text-xs text-slate-500">
                    No custom breach rules configured yet. Click{" "}
                    <strong>+ Add Rule</strong> to add SLA-breach or
                    operational rules to this contract.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {breachRules.map((rule, idx) => {
                      const typeMeta = BREACH_RULE_TYPES.find(
                        (t) => t.value === rule.rule_type,
                      );
                      return (
                        <div
                          key={rule.id || idx}
                          className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <select
                              value={rule.rule_type}
                              onChange={(e) =>
                                updateBreachRule(idx, "rule_type", e.target.value)
                              }
                              className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
                            >
                              {BREACH_RULE_TYPES.map((t) => (
                                <option key={t.value} value={t.value}>
                                  {t.label}
                                </option>
                              ))}
                            </select>

                            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(rule.enabled)}
                                onChange={(e) =>
                                  updateBreachRule(
                                    idx,
                                    "enabled",
                                    e.target.checked,
                                  )
                                }
                                className="rounded border-slate-300 text-indigo-600"
                              />
                              Active
                            </label>

                            <button
                              type="button"
                              onClick={() => removeBreachRule(idx)}
                              className="p-1 text-slate-400 hover:text-rose-600"
                              title="Remove rule"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                            <div>
                              <label className="block text-[11px] text-slate-500 mb-0.5">
                                {typeMeta?.thresholdLabel || "Threshold"}
                              </label>
                              <input
                                type="number"
                                step="0.1"
                                value={rule.threshold}
                                onChange={(e) =>
                                  updateBreachRule(
                                    idx,
                                    "threshold",
                                    e.target.value,
                                  )
                                }
                                className="w-full rounded border border-slate-300 bg-white px-2 py-1"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-slate-500 mb-0.5">
                                Mode
                              </label>
                              <select
                                value={rule.deduction_mode}
                                onChange={(e) =>
                                  updateBreachRule(
                                    idx,
                                    "deduction_mode",
                                    e.target.value,
                                  )
                                }
                                className="w-full rounded border border-slate-300 bg-white px-2 py-1"
                              >
                                <option value="FIXED_RS">Fixed (₹)</option>
                                <option value="PERCENT_OF_BUDGET">% Budget</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] text-slate-500 mb-0.5">
                                Deduction ({rule.deduction_mode === "PERCENT_OF_BUDGET" ? "%" : "₹"})
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={rule.deduction_value}
                                onChange={(e) =>
                                  updateBreachRule(
                                    idx,
                                    "deduction_value",
                                    e.target.value,
                                  )
                                }
                                className="w-full rounded border border-slate-300 bg-white px-2 py-1"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-slate-500 mb-0.5">
                                Max Cap (%)
                              </label>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                placeholder="20"
                                value={rule.max_cap_pct ?? ""}
                                onChange={(e) =>
                                  updateBreachRule(
                                    idx,
                                    "max_cap_pct",
                                    e.target.value,
                                  )
                                }
                                className="w-full rounded border border-slate-300 bg-white px-2 py-1"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </form>

        <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-white"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {isSaving ? "Saving..." : "Save Contract & Rules"}
          </button>
        </div>
      </div>
    </div>
  );
}
