import React from "react";

const STAT_CARDS = Array.from({ length: 4 });
const REVIEW_CARDS = Array.from({ length: 6 });
const LIST_ROWS = Array.from({ length: 7 });

/**
 * Theme-aware skeleton placeholder matching the User Reviews (/users/review) page layout.
 */
export default function UserReviewsSkeleton({ viewMode = "card" }) {
  const pulseBlock = "animate-pulse rounded bg-slate-200/80 dark:bg-slate-700/60";

  return (
    <div
      className="min-h-screen bg-background text-foreground p-4 sm:p-6 md:p-8"
      aria-busy="true"
      aria-label="Loading user reviews"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header + View Toggle Skeleton */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl shrink-0 ${pulseBlock}`} />
            <div className="space-y-2">
              <div className={`h-7 w-44 ${pulseBlock}`} />
              <div className={`h-3.5 w-72 max-w-[65vw] ${pulseBlock}`} />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className={`h-9 w-36 rounded-xl ${pulseBlock}`} />
            <div className={`h-9 w-24 rounded-xl ${pulseBlock}`} />
          </div>
        </div>

        {/* Summary Stats Skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl p-4 bg-[var(--surface)] border border-[var(--border)] space-y-2.5"
            >
              <div className={`h-3 w-24 ${pulseBlock}`} />
              <div className={`h-7 w-16 ${pulseBlock}`} />
              <div className={`h-3 w-32 ${pulseBlock}`} />
            </div>
          ))}
        </div>

        {/* Filter Bar Skeleton */}
        <div className="rounded-2xl p-4 bg-[var(--surface)] border border-[var(--border)] flex flex-wrap items-center gap-3">
          <div className={`h-10 flex-1 min-w-[220px] rounded-xl ${pulseBlock}`} />
          <div className={`h-10 w-40 rounded-xl ${pulseBlock}`} />
          <div className={`h-10 w-36 rounded-xl ${pulseBlock}`} />
          <div className={`h-10 w-36 rounded-xl ${pulseBlock}`} />
          <div className={`h-10 w-28 rounded-xl ${pulseBlock}`} />
        </div>

        {/* Content Skeleton */}
        {viewMode === "list" ? (
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] overflow-hidden divide-y divide-[var(--border)]">
            {LIST_ROWS.map((_, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-4 px-5 py-4 items-center">
                <div className="col-span-3 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full shrink-0 ${pulseBlock}`} />
                  <div className="space-y-1.5 flex-1">
                    <div className={`h-3.5 w-28 ${pulseBlock}`} />
                    <div className={`h-3 w-20 ${pulseBlock}`} />
                  </div>
                </div>
                <div className="col-span-3 space-y-1.5">
                  <div className={`h-3.5 w-36 ${pulseBlock}`} />
                  <div className={`h-3 w-24 ${pulseBlock}`} />
                </div>
                <div className="col-span-2">
                  <div className={`h-6 w-16 rounded-full ${pulseBlock}`} />
                </div>
                <div className="col-span-3 space-y-1.5">
                  <div className={`h-3.5 w-full ${pulseBlock}`} />
                  <div className={`h-3 w-2/3 ${pulseBlock}`} />
                </div>
                <div className="col-span-1 flex justify-end">
                  <div className={`h-7 w-7 rounded-lg ${pulseBlock}`} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {REVIEW_CARDS.map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl p-5 bg-[var(--surface)] border border-[var(--border)] space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`w-10 h-10 rounded-full shrink-0 ${pulseBlock}`} />
                    <div className="space-y-1.5 flex-1">
                      <div className={`h-4 w-32 ${pulseBlock}`} />
                      <div className={`h-3 w-24 ${pulseBlock}`} />
                    </div>
                  </div>
                  <div className={`h-7 w-14 rounded-full shrink-0 ${pulseBlock}`} />
                </div>

                <div className="space-y-2">
                  <div className={`h-3.5 w-full ${pulseBlock}`} />
                  <div className={`h-3.5 w-5/6 ${pulseBlock}`} />
                </div>

                <div className="flex gap-2">
                  <div className={`h-6 w-20 rounded-full ${pulseBlock}`} />
                  <div className={`h-6 w-24 rounded-full ${pulseBlock}`} />
                </div>

                <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between">
                  <div className={`h-3.5 w-28 ${pulseBlock}`} />
                  <div className={`h-8 w-20 rounded-lg ${pulseBlock}`} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
