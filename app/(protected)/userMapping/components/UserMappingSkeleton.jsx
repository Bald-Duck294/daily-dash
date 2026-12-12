import React from "react";

const SKELETON_ROWS = Array.from({ length: 8 });
const STAT_CARDS = Array.from({ length: 3 });

/**
 * Theme-aware skeleton placeholder matching the Cleaner Assignments (userMapping) page.
 */
export default function UserMappingSkeleton() {
  const pulseBlock = "animate-pulse rounded bg-slate-200/80 dark:bg-slate-700/60";

  return (
    <div
      className="min-h-screen p-6"
      style={{ background: "var(--assignment-bg)" }}
      aria-busy="true"
      aria-label="Loading assignments"
    >
      <div className="max-w-[1400px] mx-auto space-y-8">
        {/* Header Card Skeleton */}
        <div
          className="rounded-xl p-4 flex flex-col md:flex-row justify-between items-center gap-3 md:mt-[-30px]"
          style={{
            background: "var(--assignment-surface)",
            border: "1px solid var(--assignment-border)",
            boxShadow: "var(--assignment-shadow)",
          }}
        >
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className={`w-10 h-10 rounded-xl shrink-0 ${pulseBlock}`} />
            <div className="space-y-2">
              <div className={`h-5 w-48 ${pulseBlock}`} />
              <div className={`h-3 w-56 ${pulseBlock}`} />
            </div>
          </div>
          <div className={`h-9 w-36 rounded-lg ${pulseBlock}`} />
        </div>

        {/* 3 Stats Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:mt-[-15px]">
          {STAT_CARDS.map((_, idx) => (
            <div
              key={idx}
              className="rounded-xl p-5 flex items-center justify-between"
              style={{
                background: "var(--assignment-surface)",
                border: "1px solid var(--assignment-border)",
                boxShadow: "var(--assignment-shadow)",
              }}
            >
              <div className="space-y-2">
                <div className={`h-3 w-24 ${pulseBlock}`} />
                <div className={`h-7 w-14 ${pulseBlock}`} />
              </div>
              <div className={`w-10 h-10 rounded-xl ${pulseBlock}`} />
            </div>
          ))}
        </div>

        {/* Search + Table Card Skeleton */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background: "var(--assignment-surface)",
            border: "1px solid var(--assignment-border)",
            boxShadow: "var(--assignment-shadow)",
          }}
        >
          <div
            className="p-4 border-b flex flex-col sm:flex-row items-center justify-between gap-3"
            style={{ borderColor: "var(--assignment-border)" }}
          >
            <div className={`h-10 w-full sm:w-80 rounded-xl ${pulseBlock}`} />
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <div className={`h-9 w-28 rounded-lg ${pulseBlock}`} />
              <div className={`h-9 w-28 rounded-lg ${pulseBlock}`} />
            </div>
          </div>

          <div className="divide-y" style={{ borderColor: "var(--assignment-border)" }}>
            {SKELETON_ROWS.map((_, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 gap-4 px-5 py-4 items-center"
                style={{ borderColor: "var(--assignment-border)" }}
              >
                <div className="col-span-1">
                  <div className={`h-6 w-6 rounded-md ${pulseBlock}`} />
                </div>
                <div className="col-span-3 flex items-center gap-3">
                  <div className={`h-9 w-9 rounded-full shrink-0 ${pulseBlock}`} />
                  <div className="space-y-1.5 flex-1">
                    <div className={`h-3.5 w-28 ${pulseBlock}`} />
                    <div className={`h-3 w-20 ${pulseBlock}`} />
                  </div>
                </div>
                <div className="col-span-3">
                  <div className={`h-4 w-36 ${pulseBlock}`} />
                </div>
                <div className="col-span-2">
                  <div className={`h-6 w-24 rounded-md ${pulseBlock}`} />
                </div>
                <div className="col-span-2">
                  <div className={`h-6 w-20 rounded-md ${pulseBlock}`} />
                </div>
                <div className="col-span-1 flex justify-end gap-1.5">
                  <div className={`h-7 w-7 rounded-lg ${pulseBlock}`} />
                  <div className={`h-7 w-7 rounded-lg ${pulseBlock}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
