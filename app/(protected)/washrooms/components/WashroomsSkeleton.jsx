import React from "react";

const SKELETON_ROWS = Array.from({ length: 8 });
const SKELETON_CARDS = Array.from({ length: 6 });

/**
 * Theme-aware skeleton placeholder matching the Washroom Locations page layout.
 */
export default function WashroomsSkeleton({ viewMode = "table" }) {
  const pulseBlock = "animate-pulse rounded bg-slate-200/80 dark:bg-slate-700/60";

  return (
    <div className="min-h-screen p-6 font-sans bg-gradient-to-br from-slate-50 via-white to-blue-50/30 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900" aria-busy="true" aria-label="Loading washrooms">
      <div className="max-w-[1600px] mx-auto w-full">
        {/* Header Card Skeleton */}
        <div
          className="rounded-2xl p-4 sm:p-6 mb-6 md:mt-[-30px]"
          style={{
            background: "var(--washroom-surface)",
            border: "1px solid var(--washroom-border)",
            boxShadow: "var(--washroom-shadow)",
          }}
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg shrink-0 ${pulseBlock}`} />
              <div className="space-y-2">
                <div className={`h-5 w-48 ${pulseBlock}`} />
                <div className={`h-3 w-72 max-w-[60vw] ${pulseBlock}`} />
              </div>
            </div>

            <div className="flex gap-2 w-full md:w-auto">
              <div className={`h-9 w-32 rounded-lg ${pulseBlock}`} />
              <div className={`h-9 w-24 rounded-lg ${pulseBlock}`} />
            </div>
          </div>
        </div>

        {/* Filters Bar Skeleton */}
        <div
          className="rounded-xl p-2 mb-4 flex flex-col xl:flex-row items-center gap-2"
          style={{
            background: "var(--washroom-surface)",
            border: "1px solid var(--washroom-border)",
            boxShadow: "var(--washroom-shadow)",
          }}
        >
          <div className={`h-9 flex-1 w-full xl:w-auto min-w-[260px] rounded-lg ${pulseBlock}`} />
          <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto justify-end">
            <div className={`h-8 w-28 rounded-lg ${pulseBlock}`} />
            <div className={`h-8 w-36 rounded-lg ${pulseBlock}`} />
            <div className={`h-8 w-24 rounded-lg ${pulseBlock}`} />
            <div className={`h-8 w-32 rounded-lg ${pulseBlock}`} />
            <div className={`h-8 w-44 rounded-lg ${pulseBlock}`} />
            <div className={`h-8 w-16 rounded-lg ${pulseBlock}`} />
          </div>
        </div>

        {/* Content Skeleton (Grid or Table) */}
        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SKELETON_CARDS.map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl p-5 space-y-4"
                style={{
                  background: "var(--washroom-surface)",
                  border: "1px solid var(--washroom-border)",
                  boxShadow: "var(--washroom-shadow)",
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2 flex-1">
                    <div className={`h-5 w-3/4 ${pulseBlock}`} />
                    <div className={`h-3.5 w-1/2 ${pulseBlock}`} />
                  </div>
                  <div className={`h-7 w-16 rounded-full shrink-0 ${pulseBlock}`} />
                </div>

                <div className="flex gap-2">
                  <div className={`h-6 w-24 rounded-md ${pulseBlock}`} />
                  <div className={`h-6 w-28 rounded-md ${pulseBlock}`} />
                </div>

                <div className="pt-3 border-t flex items-center justify-between" style={{ borderColor: "var(--washroom-border)" }}>
                  <div className="flex items-center gap-2">
                    <div className={`h-7 w-7 rounded-full ${pulseBlock}`} />
                    <div className={`h-3.5 w-24 ${pulseBlock}`} />
                  </div>
                  <div className="flex gap-2">
                    <div className={`h-7 w-7 rounded-lg ${pulseBlock}`} />
                    <div className={`h-7 w-7 rounded-lg ${pulseBlock}`} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              background: "var(--washroom-surface)",
              border: "1px solid var(--washroom-border)",
              boxShadow: "var(--washroom-shadow)",
            }}
          >
            {/* Table Header Skeleton */}
            <div
              className="grid grid-cols-12 gap-4 px-5 py-3.5 border-b"
              style={{
                background: "var(--washroom-input-bg)",
                borderColor: "var(--washroom-border)",
              }}
            >
              <div className={`col-span-1 h-3.5 w-8 ${pulseBlock}`} />
              <div className={`col-span-3 h-3.5 w-32 ${pulseBlock}`} />
              <div className={`col-span-2 h-3.5 w-24 ${pulseBlock}`} />
              <div className={`col-span-2 h-3.5 w-24 ${pulseBlock}`} />
              <div className={`col-span-1 h-3.5 w-14 ${pulseBlock}`} />
              <div className={`col-span-2 h-3.5 w-20 ${pulseBlock}`} />
              <div className={`col-span-1 h-3.5 w-12 ml-auto ${pulseBlock}`} />
            </div>

            {/* Table Rows Skeleton */}
            <div className="divide-y" style={{ borderColor: "var(--washroom-border)" }}>
              {SKELETON_ROWS.map((_, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-4 px-5 py-4 items-center"
                  style={{ borderColor: "var(--washroom-border)" }}
                >
                  <div className="col-span-1 flex items-center gap-2">
                    <div className={`h-4 w-4 rounded ${pulseBlock}`} />
                    <div className={`h-3.5 w-6 ${pulseBlock}`} />
                  </div>

                  <div className="col-span-3 space-y-2">
                    <div className={`h-4 w-4/5 ${pulseBlock}`} />
                    <div className={`h-3 w-3/5 ${pulseBlock}`} />
                  </div>

                  <div className="col-span-2">
                    <div className={`h-6 w-24 rounded-full ${pulseBlock}`} />
                  </div>

                  <div className="col-span-2 space-y-1.5">
                    <div className={`h-3.5 w-28 ${pulseBlock}`} />
                    <div className={`h-3 w-20 ${pulseBlock}`} />
                  </div>

                  <div className="col-span-1">
                    <div className={`h-6 w-14 rounded-lg ${pulseBlock}`} />
                  </div>

                  <div className="col-span-2 flex items-center gap-2">
                    <div className={`h-7 w-7 rounded-full shrink-0 ${pulseBlock}`} />
                    <div className={`h-3.5 w-20 ${pulseBlock}`} />
                  </div>

                  <div className="col-span-1 flex justify-end gap-1.5">
                    <div className={`h-7 w-7 rounded-lg ${pulseBlock}`} />
                    <div className={`h-7 w-7 rounded-lg ${pulseBlock}`} />
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Footer Skeleton */}
            <div
              className="px-5 py-3.5 border-t flex items-center justify-between"
              style={{ borderColor: "var(--washroom-border)" }}
            >
              <div className={`h-3.5 w-40 ${pulseBlock}`} />
              <div className="flex items-center gap-2">
                <div className={`h-8 w-8 rounded-lg ${pulseBlock}`} />
                <div className={`h-8 w-8 rounded-lg ${pulseBlock}`} />
                <div className={`h-8 w-8 rounded-lg ${pulseBlock}`} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
