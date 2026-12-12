import React from "react";

const KPI_CARDS = Array.from({ length: 4 });
const ACTIVITY_CARDS = Array.from({ length: 8 });

/**
 * Theme-aware skeleton placeholder for the Cleaner Activity (/cleaners) page and grid.
 */
export default function CleanersActivitySkeleton({ gridOnly = false }) {
  const pulseBlock = "animate-pulse rounded bg-slate-200/80 dark:bg-slate-700/60";

  const cardsGrid = ACTIVITY_CARDS.map((_, idx) => (
    <div
      key={idx}
      className="rounded-xl p-4 flex flex-col gap-3.5"
      style={{
        background: "var(--cleaner-surface, #ffffff)",
        border: "1px solid var(--cleaner-border, #e5e7eb)",
      }}
    >
      {/* Top row: cleaner + status badge */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 flex-1">
          <div className={`w-9 h-9 rounded-full shrink-0 ${pulseBlock}`} />
          <div className="space-y-1.5 flex-1">
            <div className={`h-4 w-3/4 ${pulseBlock}`} />
            <div className={`h-3 w-1/2 ${pulseBlock}`} />
          </div>
        </div>
        <div className={`h-6 w-20 rounded-full shrink-0 ${pulseBlock}`} />
      </div>

      {/* Location + timestamp lines */}
      <div className="space-y-2">
        <div className={`h-3.5 w-5/6 ${pulseBlock}`} />
        <div className={`h-3 w-2/3 ${pulseBlock}`} />
      </div>

      {/* Photo thumbnails */}
      <div className="grid grid-cols-2 gap-2">
        <div className={`h-24 rounded-lg ${pulseBlock}`} />
        <div className={`h-24 rounded-lg ${pulseBlock}`} />
      </div>

      {/* Footer score + button */}
      <div
        className="pt-3 border-t flex items-center justify-between"
        style={{ borderColor: "var(--cleaner-border, #e5e7eb)" }}
      >
        <div className={`h-6 w-16 rounded-md ${pulseBlock}`} />
        <div className={`h-8 w-24 rounded-lg ${pulseBlock}`} />
      </div>
    </div>
  ));

  if (gridOnly) {
    return <>{cardsGrid}</>;
  }

  return (
    <div className="min-h-screen p-6" aria-busy="true" aria-label="Loading cleaner activity">
      <div className="max-w-[1600px] mx-auto space-y-5">
        {/* Header Card Skeleton */}
        <div
          className="rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          style={{
            background: "var(--cleaner-surface, #ffffff)",
            border: "1px solid var(--cleaner-border, #e5e7eb)",
          }}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl shrink-0 ${pulseBlock}`} />
            <div className="space-y-2">
              <div className={`h-5 w-48 ${pulseBlock}`} />
              <div className={`h-3 w-64 ${pulseBlock}`} />
            </div>
          </div>
          <div className="flex gap-2">
            <div className={`h-9 w-28 rounded-lg ${pulseBlock}`} />
            <div className={`h-9 w-28 rounded-lg ${pulseBlock}`} />
          </div>
        </div>

        {/* KPI Cards Skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {KPI_CARDS.map((_, idx) => (
            <div
              key={idx}
              className="rounded-xl p-4 space-y-2.5"
              style={{
                background: "var(--cleaner-surface, #ffffff)",
                border: "1px solid var(--cleaner-border, #e5e7eb)",
              }}
            >
              <div className={`h-3 w-24 ${pulseBlock}`} />
              <div className={`h-7 w-14 ${pulseBlock}`} />
              <div className={`h-3 w-32 ${pulseBlock}`} />
            </div>
          ))}
        </div>

        {/* Filter Bar Skeleton */}
        <div
          className="rounded-xl p-3 flex flex-wrap items-center gap-3"
          style={{
            background: "var(--cleaner-surface, #ffffff)",
            border: "1px solid var(--cleaner-border, #e5e7eb)",
          }}
        >
          <div className={`h-9 flex-1 min-w-[220px] rounded-lg ${pulseBlock}`} />
          <div className={`h-9 w-36 rounded-lg ${pulseBlock}`} />
          <div className={`h-9 w-36 rounded-lg ${pulseBlock}`} />
          <div className={`h-9 w-32 rounded-lg ${pulseBlock}`} />
          <div className={`h-9 w-24 rounded-lg ${pulseBlock}`} />
        </div>

        {/* Activity Cards Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          {cardsGrid}
        </div>
      </div>
    </div>
  );
}
