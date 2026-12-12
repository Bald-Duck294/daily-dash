import React from "react";

const SIDEBAR_ITEMS = Array.from({ length: 6 });
const PREVIEW_ROWS = Array.from({ length: 6 });

/**
 * Theme-aware skeleton placeholder for the Analytics Reports (/reports) page
 * and for inline report generation preview.
 */
export default function ReportsSkeleton({ previewOnly = false }) {
  const pulseBlock = "animate-pulse rounded bg-slate-200/80 dark:bg-slate-700/60";

  if (previewOnly) {
    return (
      <div
        className="mt-6 rounded-2xl p-5 bg-[var(--report-surface)] border border-[var(--report-border)] shadow-[var(--report-shadow)] space-y-4"
        aria-busy="true"
        aria-label="Generating report"
      >
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className={`h-4 w-48 ${pulseBlock}`} />
            <div className={`h-3 w-64 ${pulseBlock}`} />
          </div>
          <div className={`h-8 w-28 rounded-lg ${pulseBlock}`} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="p-3 rounded-xl border border-[var(--report-border)] space-y-2"
            >
              <div className={`h-3 w-20 ${pulseBlock}`} />
              <div className={`h-6 w-14 ${pulseBlock}`} />
            </div>
          ))}
        </div>

        <div className="divide-y divide-[var(--report-border)] border border-[var(--report-border)] rounded-xl overflow-hidden">
          {PREVIEW_ROWS.map((_, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-3 px-4 py-3 items-center">
              <div className={`col-span-3 h-3.5 ${pulseBlock}`} />
              <div className={`col-span-3 h-3.5 ${pulseBlock}`} />
              <div className={`col-span-2 h-3.5 ${pulseBlock}`} />
              <div className={`col-span-2 h-3.5 ${pulseBlock}`} />
              <div className={`col-span-2 h-5 rounded-full ${pulseBlock}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen p-4 md:p-8 font-sans bg-[var(--background)]"
      aria-busy="true"
      aria-label="Loading reports"
    >
      <div className="max-w-[1400px] mx-auto space-y-6">
        {/* Header Skeleton */}
        <div className="flex items-center gap-4 mb-8">
          <div className={`w-12 h-12 rounded-xl shrink-0 ${pulseBlock}`} />
          <div className="space-y-2">
            <div className={`h-6 w-56 ${pulseBlock}`} />
            <div className={`h-3.5 w-72 ${pulseBlock}`} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar Skeleton */}
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="rounded-2xl p-3 bg-[var(--report-surface)] border border-[var(--report-border)] shadow-[var(--report-shadow)] space-y-2">
              <div className={`h-4 w-32 mx-2 my-2 ${pulseBlock}`} />
              {SIDEBAR_ITEMS.map((_, idx) => (
                <div key={idx} className={`h-13 w-full rounded-xl ${pulseBlock}`} />
              ))}
            </div>
          </div>

          {/* Config Card Skeleton */}
          <div className="lg:col-span-8 xl:col-span-9">
            <div className="h-full p-6 md:p-8 rounded-2xl bg-[var(--report-surface)] border border-[var(--report-border)] shadow-[var(--report-shadow)] space-y-8">
              <div className="flex items-center gap-3 pb-6 border-b border-[var(--report-divider)]">
                <div className={`w-9 h-9 rounded-lg ${pulseBlock}`} />
                <div className="space-y-2">
                  <div className={`h-4 w-44 ${pulseBlock}`} />
                  <div className={`h-3 w-64 ${pulseBlock}`} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className={`h-3.5 w-28 ${pulseBlock}`} />
                    <div className={`h-11 w-full rounded-xl ${pulseBlock}`} />
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[var(--report-divider)] flex justify-end gap-3">
                <div className={`h-11 w-32 rounded-xl ${pulseBlock}`} />
                <div className={`h-11 w-44 rounded-xl ${pulseBlock}`} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
