"use client";

import React, { useEffect } from "react";
import {
  ShieldCheck,
  Droplets,
  Users,
  Activity,
  Settings2,
  Lock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  useGetLimits,
  useGetDefaultLimits,
} from "@/features/systemLimits/systemLimits.queries";

const CANONICAL_META = [
  {
    key: "MAX_WASHROOMS",
    title: "Max Washrooms",
    description: "Maximum washroom locations allowed for this workspace.",
    type: "entity",
  },
  {
    key: "MAX_USERS",
    title: "Max Users",
    description:
      "Total non-super-admin accounts (admins, supervisors, cleaners, facility admins).",
    type: "entity",
  },
  {
    key: "MAX_ADMINS",
    title: "Max Admins",
    description: "Maximum company admin accounts (role ID 2) permitted.",
    type: "entity",
  },
  {
    key: "MAX_CLEANERS",
    title: "Max Cleaners",
    description: "Maximum cleaner accounts (role ID 5) permitted.",
    type: "entity",
  },
  {
    key: "MAX_SUPERVISORS",
    title: "Max Supervisors",
    description: "Maximum supervisor accounts (role ID 3) permitted.",
    type: "entity",
  },
  {
    key: "MAX_WASHROOMS_PER_CLEANER",
    title: "Max Washrooms / Cleaner",
    description: "Maximum active washroom assignments per cleaner.",
    type: "relational",
  },
  {
    key: "MAX_CLEANERS_PER_WASHROOM",
    title: "Max Cleaners / Washroom",
    description: "Maximum active cleaners assigned to a single washroom.",
    type: "relational",
  },
];

export default function LimitsStep({
  companyId,
  userRoleId,
  limits = [],
  onChange,
  onNext,
}) {
  const isSuperAdmin = Number(userRoleId) === 1;

  const { data: companyLimits = [], isLoading: loadingCompany } = useGetLimits(
    companyId || "global",
    {
      enabled: Boolean(companyId),
      staleTime: 0,
      refetchOnMount: "always",
    },
  );
  const { data: defaultLimits = [], isLoading: loadingDefaults } =
    useGetDefaultLimits({
      enabled: !companyId,
    });

  // Always overwrite non-Super-Admin limits from live API response; hydrate Super Admin draft if empty
  useEffect(() => {
    const source = companyId ? companyLimits : defaultLimits;
    if (!source || source.length === 0) return;
    if (isSuperAdmin && limits && limits.length > 0) return;

    const normalized = CANONICAL_META.map((meta) => {
      const found = source.find((item) => item.limit_key === meta.key);
      return {
        limit_key: meta.key,
        limit_value: found ? Number(found.limit_value ?? 0) : 0,
        is_enabled: found ? Boolean(found.is_enabled) : true,
        is_inherited: found ? Boolean(found.is_inherited) : true,
      };
    });
    const prevStr = JSON.stringify(limits || []);
    const nextStr = JSON.stringify(normalized);
    if (prevStr !== nextStr) {
      onChange(normalized);
    }
  }, [isSuperAdmin, companyId, limits, companyLimits, defaultLimits, onChange]);

  const effectiveLimits =
    isSuperAdmin && limits && limits.length > 0
      ? limits
      : CANONICAL_META.map((meta) => {
          const source = companyId ? companyLimits : defaultLimits;
          const found = source.find((item) => item.limit_key === meta.key);
          return {
            limit_key: meta.key,
            limit_value: found ? Number(found.limit_value ?? 0) : 0,
            is_enabled: found ? Boolean(found.is_enabled) : true,
            is_inherited: found ? Boolean(found.is_inherited) : true,
          };
        });

  const handleUpdateItem = (key, patch) => {
    if (!isSuperAdmin) return;
    const next = effectiveLimits.map((item) =>
      item.limit_key === key ? { ...item, ...patch, is_inherited: false } : item,
    );
    onChange(next);
  };

  const getIcon = (key) => {
    if (key.includes("WASHROOM"))
      return <Droplets className="w-5 h-5 text-blue-600" />;
    if (key.includes("CLEANER"))
      return <Activity className="w-5 h-5 text-emerald-600" />;
    if (key.includes("USER") || key.includes("SUPERVISOR"))
      return <Users className="w-5 h-5 text-indigo-600" />;
    return <Settings2 className="w-5 h-5 text-slate-600" />;
  };

  const isLoading = loadingCompany && loadingDefaults && effectiveLimits.length === 0;

  const byKey = Object.fromEntries(effectiveLimits.map((l) => [l.limit_key, l]));
  const maxU = byKey.MAX_USERS;
  const adminsCap = byKey.MAX_ADMINS?.is_enabled
    ? Number(byKey.MAX_ADMINS.limit_value ?? 0)
    : 0;
  const cleanersCap = byKey.MAX_CLEANERS?.is_enabled
    ? Number(byKey.MAX_CLEANERS.limit_value ?? 0)
    : 0;
  const supervisorsCap = byKey.MAX_SUPERVISORS?.is_enabled
    ? Number(byKey.MAX_SUPERVISORS.limit_value ?? 0)
    : 0;
  const hierarchyInvalid =
    Boolean(maxU?.is_enabled) &&
    adminsCap + cleanersCap + supervisorsCap > Number(maxU?.limit_value ?? 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-blue-700" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              {isSuperAdmin ? "Configure Workspace Quotas" : "Assigned Plan Quotas"}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {isSuperAdmin
                ? "Set isolated capacity limits for this company before building hierarchy, washrooms, and staff."
                : "Review your organization's active capacity limits. These quotas are enforced across the following setup steps."}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border shrink-0 ${
            isSuperAdmin
              ? "bg-blue-50 text-blue-700 border-blue-200"
              : "bg-slate-100 text-slate-700 border-slate-300"
          }`}
        >
          {isSuperAdmin ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" /> Super Admin Editable
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" /> Read-Only Plan View
            </>
          )}
        </span>
      </div>

      {/* Quota Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-40 bg-white border border-slate-200 rounded-2xl p-5 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CANONICAL_META.map((meta) => {
            const item = effectiveLimits.find((l) => l.limit_key === meta.key) || {
              limit_key: meta.key,
              limit_value: 0,
              is_enabled: true,
              is_inherited: true,
            };
            const isBlockedZero = item.is_enabled && Number(item.limit_value) === 0;

            return (
              <div
                key={meta.key}
                className={`bg-white border rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4 ${
                  isBlockedZero ? "border-amber-300" : "border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                      {getIcon(meta.key)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">
                        {meta.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                        {meta.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Status Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  {!item.is_enabled && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Unlimited
                    </span>
                  )}
                  {isBlockedZero && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      <AlertTriangle className="w-3 h-3" /> 0 allowed (Blocked)
                    </span>
                  )}
                  {item.is_enabled && Number(item.limit_value) > 0 && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      Enforced: Max {item.limit_value}
                    </span>
                  )}
                </div>

                {/* Controls or Read-only Value */}
                {isSuperAdmin ? (
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(item.is_enabled)}
                        onChange={(e) =>
                          handleUpdateItem(meta.key, {
                            is_enabled: e.target.checked,
                          })
                        }
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      Enforce
                    </label>

                    <input
                      type="number"
                      min="0"
                      disabled={!item.is_enabled}
                      value={item.limit_value}
                      onChange={(e) =>
                        handleUpdateItem(meta.key, {
                          limit_value: Math.max(
                            0,
                            parseInt(e.target.value, 10) || 0,
                          ),
                        })
                      }
                      className="w-28 px-3 py-1.5 text-right font-bold text-slate-900 border border-slate-300 rounded-lg text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none disabled:bg-slate-100 disabled:text-slate-400"
                    />
                  </div>
                ) : (
                  <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Quota
                    </span>
                    <span className="text-2xl font-black text-slate-900">
                      {item.is_enabled ? item.limit_value : "Unlimited"}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {hierarchyInvalid && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Admins + Cleaners + Supervisors cannot exceed Total Users
        </div>
      )}

      {/* Footer */}
      <div className="flex justify-end pt-4 border-t border-slate-200">
        <button
          type="button"
          disabled={hierarchyInvalid}
          onClick={() => onNext(effectiveLimits)}
          className="w-full md:w-auto inline-flex items-center justify-center gap-2 font-bold text-sm rounded-lg bg-[#1F4E79] text-white px-8 py-3.5 md:py-3 hover:bg-[#163a5a] transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue to Hierarchy &rarr;
        </button>
      </div>
    </div>
  );
}
