"use client";

import React, { useState } from "react";
import {
  ShieldAlert,
  Users,
  Droplets,
  Settings2,
  Edit2,
  X,
  AlertTriangle,
  Activity,
  Building2,
  Save,
  Info,
  Globe,
  RefreshCw,
} from "lucide-react";
import {
  useGetLimits,
  useSetLimit,
  useReconcileLimits,
} from "../systemLimits.queries";
import { useCompanies } from "@/features/companies/queries/companies.queries";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const DEFAULT_KEYS = [
  "MAX_WASHROOMS",
  "MAX_USERS",
  "MAX_ADMINS",
  "MAX_CLEANERS",
  "MAX_SUPERVISORS",
  "MAX_WASHROOMS_PER_CLEANER",
  "MAX_CLEANERS_PER_WASHROOM",
];

const getLimitBounds = (limits, editingKey, draftValue, draftEnabled) => {
  if (!draftEnabled) {
    return { min: 0, max: undefined, hint: null, error: null };
  }

  const byKey = Object.fromEntries(limits.map((l) => [l.limit_key, l]));
  const maxUsersRow = byKey.MAX_USERS;
  const maxUsersEnabled = Boolean(maxUsersRow?.is_enabled);
  const maxUsers = Number(maxUsersRow?.limit_value ?? 0);
  const activeAdmins = byKey.MAX_ADMINS?.is_enabled
    ? Number(byKey.MAX_ADMINS.limit_value ?? 0)
    : 0;
  const activeCleaners = byKey.MAX_CLEANERS?.is_enabled
    ? Number(byKey.MAX_CLEANERS.limit_value ?? 0)
    : 0;
  const activeSupervisors = byKey.MAX_SUPERVISORS?.is_enabled
    ? Number(byKey.MAX_SUPERVISORS.limit_value ?? 0)
    : 0;
  const val = Number(draftValue);

  if (editingKey === "MAX_ADMINS" && maxUsersEnabled) {
    const max = Math.max(0, maxUsers - activeCleaners - activeSupervisors);
    return {
      min: 0,
      max,
      hint: `Max allowed: ${max} (Max Users − Cleaners − Supervisors)`,
      error:
        !isNaN(val) && val > max
          ? `Exceeds max allowed (${max}). Lower Cleaners/Supervisors or raise Max Users first.`
          : null,
    };
  }

  if (editingKey === "MAX_SUPERVISORS" && maxUsersEnabled) {
    const max = Math.max(0, maxUsers - activeAdmins - activeCleaners);
    return {
      min: 0,
      max,
      hint: `Max allowed: ${max} (Max Users − Admins − Cleaners)`,
      error:
        !isNaN(val) && val > max
          ? `Exceeds max allowed (${max}). Lower Admins/Cleaners or raise Max Users first.`
          : null,
    };
  }

  if (editingKey === "MAX_CLEANERS" && maxUsersEnabled) {
    const max = Math.max(0, maxUsers - activeAdmins - activeSupervisors);
    return {
      min: 0,
      max,
      hint: `Max allowed: ${max} (Max Users − Admins − Supervisors)`,
      error:
        !isNaN(val) && val > max
          ? `Exceeds max allowed (${max}). Lower Admins/Supervisors or raise Max Users first.`
          : null,
    };
  }

  if (editingKey === "MAX_USERS") {
    const min = activeAdmins + activeCleaners + activeSupervisors;
    return {
      min,
      max: undefined,
      hint: `Minimum required: ${min} (Admins + Cleaners + Supervisors)`,
      error:
        !isNaN(val) && val < min
          ? "Lower Admins, Cleaners, or Supervisors first."
          : null,
    };
  }

  return { min: 0, max: undefined, hint: null, error: null };
};

export default function LimitsDashboard() {
  const [activeCompanyId, setActiveCompanyId] = useState("global");
  const [editingKey, setEditingKey] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [editEnabled, setEditEnabled] = useState(true);

  const isGlobalView = activeCompanyId === "global";

  // React Query Hooks
  const { data: fetchedLimits = [], isLoading: loadingLimits } =
    useGetLimits(activeCompanyId);
  const { mutate: setLimit, isPending: isUpdating } = useSetLimit();
  const { mutate: reconcileLimits, isPending: isReconciling } =
    useReconcileLimits();

  const { data: companiesResponse, isLoading: loadingCompanies } = useCompanies(
    1,
    100,
  );
  const companies = Array.isArray(companiesResponse?.data)
    ? companiesResponse.data
    : Array.isArray(companiesResponse)
      ? companiesResponse
      : [];

  const limits = DEFAULT_KEYS.map((key) => {
    const found = fetchedLimits.find((d) => d.limit_key === key);
    return (
      found || {
        limit_key: key,
        limit_value: 0,
        current_value: 0,
        is_enabled: false,
        is_inherited: true,
      }
    );
  });

  const handleSaveLimit = (limitKey) => {
    const parsedVal = Math.max(0, parseInt(editValue, 10) || 0);
    const payload = {
      limit_key: limitKey,
      limit_value: parsedVal,
      is_enabled: editEnabled,
      company_id: isGlobalView ? null : activeCompanyId,
    };

    setLimit(payload, {
      onSuccess: () => setEditingKey(null),
    });
  };

  const getIcon = (key) => {
    if (key.includes("WASHROOM"))
      return <Droplets className="w-6 h-6 text-blue-600" />;
    if (key.includes("CLEANER"))
      return <Activity className="w-6 h-6 text-emerald-600" />;
    if (key.includes("ADMIN"))
      return <ShieldAlert className="w-6 h-6 text-purple-600" />;
    if (key.includes("USER") || key.includes("SUPERVISOR"))
      return <Users className="w-6 h-6 text-indigo-600" />;
    return <Settings2 className="w-6 h-6 text-slate-600" />;
  };

  const formatTitle = (key) => {
    return key
      .replace(/_/g, " ")
      .replace("MAX", "Max")
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const activeCompanyName = isGlobalView
    ? "Global Default Templates (Read-Only Fallback for Companies Without Custom Quotas)"
    : companies.find((c) => c.id.toString() === activeCompanyId)?.name ||
      `Company ID ${activeCompanyId}`;

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-100px)] p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* ================= HEADER SECTION ================= */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3 tracking-tight">
              <ShieldAlert className="w-9 h-9 text-blue-600" />
              SaaS Limits Controller
            </h1>
            <p className="text-sm text-slate-600 mt-2 font-medium">
              Super Admin Dashboard &bull; Manage company quotas and global
              default templates
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            {!isGlobalView && (
              <button
                type="button"
                disabled={isReconciling || loadingLimits}
                onClick={() =>
                  reconcileLimits({
                    companyId: activeCompanyId,
                    provisionMissing: false,
                  })
                }
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-800 font-bold text-xs uppercase tracking-wider hover:bg-slate-100 transition-colors shadow-sm disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 text-blue-600 ${isReconciling ? "animate-spin" : ""}`}
                />
                {isReconciling ? "Reconciling..." : "Reconcile Counts"}
              </button>
            )}

            {/* ================= COMPANY DROPDOWN FILTER ================= */}
            <div className="flex items-center bg-white rounded-xl shadow-sm border border-slate-200 transition-all focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-300 w-full sm:w-auto">
              <div className="flex items-center pl-4 pr-3 py-3 gap-2 border-r border-slate-100 bg-slate-50/50 rounded-l-xl">
                {isGlobalView ? (
                  <Globe className="w-4 h-4 text-blue-600" />
                ) : (
                  <Building2 className="w-4 h-4 text-slate-500" />
                )}
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Target
                </span>
              </div>

              <div className="min-w-[260px]">
                <Select
                  value={activeCompanyId}
                  onValueChange={(val) => {
                    setEditingKey(null);
                    setActiveCompanyId(val);
                  }}
                >
                  <SelectTrigger
                    className="border-0 shadow-none focus:ring-0 bg-transparent w-full font-semibold text-slate-800 h-full py-3 px-4"
                    disabled={loadingCompanies}
                  >
                    <SelectValue
                      placeholder={
                        loadingCompanies
                          ? "Loading companies..."
                          : "Select Target"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="global">
                      <span className="font-bold text-blue-700 flex items-center gap-2">
                        Global Default Templates
                      </span>
                    </SelectItem>
                    {companies.map((company) => (
                      <SelectItem
                        key={company.id}
                        value={company.id.toString()}
                      >
                        {company.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* ================= INFO BANNER ================= */}
        <div className="bg-white border border-blue-200 rounded-2xl p-5 mb-8 flex items-start gap-4 shadow-sm">
          <div className="bg-blue-50 p-2.5 rounded-xl border border-blue-200">
            <Info className="w-5 h-5 text-blue-700 shrink-0" />
          </div>
          <div className="text-sm text-slate-800 mt-0.5">
            <strong className="font-bold text-base block mb-1 text-slate-900">
              {activeCompanyName}
            </strong>
            <p className="text-slate-600">
              {isGlobalView
                ? "Global rows act strictly as read-only default templates (current_value is always 0) for companies without custom overrides."
                : "Usage counts reflect live database records. Setting a limit below current usage preserves existing items while blocking new additions."}
            </p>
          </div>
        </div>

        {/* ================= LOADING STATE ================= */}
        {loadingLimits ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 h-48 animate-pulse border border-slate-200 shadow-sm"
              >
                <div className="w-12 h-12 bg-slate-100 rounded-xl mb-6"></div>
                <div className="w-2/3 h-5 bg-slate-100 rounded mb-3"></div>
                <div className="w-1/3 h-8 bg-slate-100 rounded mt-auto"></div>
              </div>
            ))}
          </div>
        ) : (
          /* ================= CARDS GRID ================= */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {limits.map((limit) => {
              const isEditing = editingKey === limit.limit_key;
              const isRelationalLimit = limit.limit_key.includes("_PER_");

              const bounds = isEditing
                ? getLimitBounds(limits, limit.limit_key, editValue, editEnabled)
                : { min: 0, max: undefined, hint: null, error: null };
              const editHierarchyError = bounds.error;
              const isOverQuota =
                !isGlobalView &&
                !isRelationalLimit &&
                limit.is_enabled &&
                limit.current_value > limit.limit_value;

              let percentage = 0;
              if (limit.limit_value > 0) {
                percentage = Math.min(
                  100,
                  Math.round((limit.current_value / limit.limit_value) * 100),
                );
              } else if (limit.is_enabled && limit.current_value > 0) {
                percentage = 100;
              }

              let progressColor = "bg-emerald-600";
              let textColor = "text-emerald-700";
              let bgColor = "bg-emerald-50";

              if (percentage >= 75) {
                progressColor = "bg-amber-500";
                textColor = "text-amber-700";
                bgColor = "bg-amber-50";
              }
              if (percentage >= 95 || isOverQuota) {
                progressColor = "bg-red-600";
                textColor = "text-red-700";
                bgColor = "bg-red-50";
              }
              if (!limit.is_enabled) {
                progressColor = "bg-slate-300";
                textColor = "text-slate-600";
                bgColor = "bg-slate-100";
                percentage = 0;
              }

              return (
                <div
                  key={limit.limit_key}
                  className={`bg-white rounded-2xl border ${
                    isEditing
                      ? "border-blue-500 shadow-lg ring-4 ring-blue-50"
                      : isOverQuota
                        ? "border-red-300 shadow-sm"
                        : "border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300"
                  } overflow-hidden flex flex-col relative transition-all duration-200 group`}
                >
                  <div
                    className={`h-1.5 w-full ${limit.is_enabled ? progressColor : "bg-slate-200"}`}
                  ></div>

                  <div className="p-6 flex-1 flex flex-col">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-5">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center border ${bgColor} border-slate-200/70`}
                        >
                          {getIcon(limit.limit_key)}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-[15px] leading-tight">
                            {formatTitle(limit.limit_key)}
                          </h3>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                limit.is_enabled
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : "bg-slate-100 text-slate-700 border-slate-300"
                              }`}
                            >
                              {limit.is_enabled ? "ENFORCED" : "UNLIMITED"}
                            </span>
                            {!isGlobalView && limit.is_inherited && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300">
                                Default
                              </span>
                            )}
                            {isOverQuota && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                                Over Quota
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingKey(limit.limit_key);
                            setEditValue(String(limit.limit_value ?? 0));
                            setEditEnabled(Boolean(limit.is_enabled));
                          }}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit limit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="mt-auto">
                      {!isEditing ? (
                        <>
                          <div className="flex items-end justify-between mb-3">
                            {isGlobalView || isRelationalLimit ? (
                              <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-black text-slate-900 tracking-tighter leading-none">
                                  {limit.is_enabled
                                    ? limit.limit_value
                                    : "Unlimited"}
                                </span>
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                  {isGlobalView
                                    ? "Template Default"
                                    : "Max Allowed"}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-4xl font-black text-slate-900 tracking-tighter leading-none">
                                  {limit.current_value}
                                </span>
                                <span className="text-sm font-bold text-slate-500 mb-0.5">
                                  /{" "}
                                  {limit.is_enabled
                                    ? limit.limit_value
                                    : "Unlimited"}
                                </span>
                              </div>
                            )}

                            {!isGlobalView &&
                              !isRelationalLimit &&
                              limit.is_enabled && (
                                <div
                                  className={`text-xs font-black ${textColor} bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200`}
                                >
                                  {percentage}%
                                </div>
                              )}
                          </div>

                          {!isGlobalView && !isRelationalLimit && (
                            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200/70">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          )}

                          {isRelationalLimit && (
                            <div className="text-[11px] text-slate-600 font-medium mt-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
                              Applied dynamically during cleaner-washroom
                              assignments.
                            </div>
                          )}

                          {isOverQuota && (
                            <p className="flex items-center gap-1.5 text-[11px] font-bold text-red-700 mt-3 bg-red-50 p-2 rounded-lg border border-red-200">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              Existing items preserved; new additions blocked.
                            </p>
                          )}

                          {!isOverQuota &&
                            !isGlobalView &&
                            !isRelationalLimit &&
                            percentage >= 95 &&
                            limit.is_enabled && (
                              <p className="flex items-center gap-1.5 text-[11px] font-bold text-red-700 mt-3 bg-red-50 p-2 rounded-lg border border-red-200">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                Quota almost exhausted
                              </p>
                            )}
                        </>
                      ) : (
                        /* EDIT MODE */
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                              Configure Quota
                            </span>
                            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editEnabled}
                                onChange={(e) =>
                                  setEditEnabled(e.target.checked)
                                }
                                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                              />
                              Enforce Limit
                            </label>
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              min={bounds.min}
                              max={bounds.max}
                              disabled={!editEnabled}
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="flex-1 px-3 py-2 text-base font-bold text-slate-900 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 disabled:text-slate-400"
                              autoFocus
                              placeholder="0"
                            />
                            <button
                              type="button"
                              disabled={isUpdating || Boolean(editHierarchyError)}
                              onClick={() => handleSaveLimit(limit.limit_key)}
                              className="px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center font-bold text-xs transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Save className="w-4 h-4 mr-1.5" /> Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingKey(null)}
                              className="px-3 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg flex items-center justify-center transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          {bounds.hint && (
                            <p className="text-[11px] font-semibold text-slate-500 mt-2">
                              {bounds.hint}
                            </p>
                          )}
                          {editHierarchyError && (
                            <p className="text-[11px] font-bold text-red-600 mt-1">
                              {editHierarchyError}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
