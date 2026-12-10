"use client";

import React, { useState } from "react";
import { X, Sliders, Save, Scale, Plus, Trash2, RotateCcw } from "lucide-react";

const MODES = [
  { value: "PER_WASHROOM", label: "Per Washroom (Equal Split)" },
  { value: "PER_SEAT_FIXTURE", label: "Per WC / Urinal / Basin" },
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
  const [totalBudget, setTotalBudget] = useState(
    contract?.total_monthly_budget !== undefined
      ? String(contract.total_monthly_budget)
      : "30000",
  );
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
    const initial = {};
    for (const item of lineItems) {
      const existing = existingAllocs.get(String(item.location_id));
      initial[item.location_id] = {
        manual_budget:
          existing?.manual_budget !== null &&
          existing?.manual_budget !== undefined
            ? String(existing.manual_budget)
            : "",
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const overrideList = Object.entries(overrides).map(
      ([location_id, vals]) => ({
        location_id,
        manual_budget:
          vals.manual_budget === "" ? null : Number(vals.manual_budget),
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
      total_monthly_budget: Number(totalBudget || 0),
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
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Total Monthly Facility Budget (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    disabled={isShadowMode}
                    value={totalBudget}
                    onChange={(e) => setTotalBudget(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
                  />
                </div>

                <div className="flex flex-col justify-end gap-2 pb-1">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isShadowMode}
                      onChange={(e) => setIsShadowMode(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    Normalized Shadow Mode (₹100 / washroom)
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={capAt100}
                      onChange={(e) => setCapAt100(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    Cap max payout at 100% (no &gt;100% bonus)
                  </label>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">
                  Washroom Weights &amp; Manual Overrides ({lineItems.length})
                </h3>
                <p className="text-xs text-slate-500 mb-3">
                  Leave Manual Budget blank to auto-split by the selected
                  granularity, or enter custom amounts to calibrate
                  proportionally against the total budget.
                </p>
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="text-left px-3 py-2">Washroom</th>
                        <th className="text-right px-2 py-2">Seats</th>
                        <th className="text-right px-2 py-2">Urinals</th>
                        <th className="text-right px-2 py-2">Area (sqft)</th>
                        <th className="text-right px-3 py-2">Manual (₹)</th>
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
                                className="w-14 rounded border border-slate-300 px-1.5 py-1 text-right"
                              />
                            </td>
                            <td className="px-2 py-1.5 text-right">
                              <input
                                type="number"
                                min="0"
                                value={ov.urinal_count ?? 0}
                                onChange={(e) =>
                                  updateLoc(
                                    item.location_id,
                                    "urinal_count",
                                    e.target.value,
                                  )
                                }
                                className="w-14 rounded border border-slate-300 px-1.5 py-1 text-right"
                              />
                            </td>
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
                            <td className="px-3 py-1.5 text-right">
                              <input
                                type="number"
                                min="0"
                                placeholder="Auto"
                                value={ov.manual_budget ?? ""}
                                onChange={(e) =>
                                  updateLoc(
                                    item.location_id,
                                    "manual_budget",
                                    e.target.value,
                                  )
                                }
                                className="w-20 rounded border border-slate-300 px-2 py-1 text-right"
                              />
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
                    Add Score Band
                  </button>
                </div>
              </div>

              {/* Pillar 2: Frequency Bands */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Pillar 2: Cleaning Frequency Compliance Rules
                  </h3>
                  <p className="text-xs text-slate-500">
                    Controls deductions when cleaned days fall below required
                    active days (0 days = 0% STOPPED).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Compliance Min (%) — 0% Deduction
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
                      Pro-Rata Cutoff (%) — Below triggers Pro-Rata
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
                      Minor Missed Min (%)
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
                      Moderate Missed Min (%)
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
