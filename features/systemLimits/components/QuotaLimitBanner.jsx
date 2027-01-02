"use client";

import React from "react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { useGetLimits } from "../systemLimits.queries";

const LIMIT_DISPLAY_LABELS = {
  MAX_WASHROOMS: "Washrooms",
  MAX_USERS: "Total Users",
  MAX_ADMINS: "Admins",
  MAX_CLEANERS: "Cleaners",
  MAX_SUPERVISORS: "Supervisors",
  MAX_WASHROOMS_PER_CLEANER: "Washrooms / Cleaner",
  MAX_CLEANERS_PER_WASHROOM: "Cleaners / Washroom",
};

export default function QuotaLimitBanner({
  companyId,
  limitKeys = [],
  className = "",
}) {
  const { data: limits = [], isLoading } = useGetLimits(companyId, {
    enabled: Boolean(companyId) && companyId !== "null" && companyId !== "undefined",
  });

  if (!companyId || companyId === "null" || companyId === "undefined") {
    return null;
  }
  if (isLoading || !Array.isArray(limits) || limits.length === 0) {
    return null;
  }

  const relevant = limitKeys
    .map((key) => limits.find((l) => l.limit_key === key))
    .filter(Boolean);

  if (relevant.length === 0) return null;

  const anyReached = relevant.some(
    (item) =>
      !item.limit_key.includes("_PER_") &&
      item.is_enabled &&
      Number(item.current_value) >= Number(item.limit_value),
  );

  return (
    <div
      className={`rounded-xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs ${
        anyReached
          ? "bg-amber-50 border-amber-300 text-amber-900"
          : "bg-white border-slate-200 text-slate-700"
      } ${className}`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
          {anyReached ? (
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
          )}
          Plan Quota:
        </span>

        {relevant.map((item) => {
          const label = LIMIT_DISPLAY_LABELS[item.limit_key] || item.limit_key;
          const isRelational = item.limit_key.includes("_PER_");
          const isAtLimit =
            !isRelational &&
            item.is_enabled &&
            Number(item.current_value) >= Number(item.limit_value);

          return (
            <span
              key={item.limit_key}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-semibold ${
                isAtLimit
                  ? "bg-red-50 border-red-200 text-red-700"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}
            >
              <span>{label}:</span>
              <span className="font-black">
                {!item.is_enabled
                  ? "Unlimited"
                  : isRelational
                    ? `Max ${item.limit_value}`
                    : `${item.current_value} / ${item.limit_value}`}
              </span>
            </span>
          );
        })}
      </div>

      {anyReached && (
        <span className="font-bold text-amber-800">
          Limit reached &mdash; contact your Super Admin to increase your plan.
        </span>
      )}
    </div>
  );
}
