import React from "react";

/**
 * Skeleton placeholder for the Washroom Map (/locations) page and map canvas.
 */
export default function LocationsMapSkeleton({ mapOnly = false }) {
  const pulseBlock = "animate-pulse rounded bg-slate-200/80 dark:bg-slate-700/60";

  const mapBox = (
    <div
      className="relative w-full h-[75vh] min-h-[420px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 overflow-hidden animate-pulse"
      aria-busy="true"
      aria-label="Loading map"
    >
      {/* Subtle map grid lines */}
      <div className="absolute inset-0 grid grid-cols-6 grid-rows-4 opacity-30">
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} className="border border-slate-200/70 dark:border-slate-700/50" />
        ))}
      </div>

      {/* Simulated map pins */}
      <div className="absolute top-[28%] left-[25%] w-7 h-7 rounded-full bg-slate-300 dark:bg-slate-600 shadow" />
      <div className="absolute top-[45%] left-[52%] w-8 h-8 rounded-full bg-slate-300 dark:bg-slate-600 shadow" />
      <div className="absolute top-[60%] left-[38%] w-6 h-6 rounded-full bg-slate-300 dark:bg-slate-600 shadow" />
      <div className="absolute top-[35%] left-[72%] w-7 h-7 rounded-full bg-slate-300 dark:bg-slate-600 shadow" />

      {/* Top-right map control pill */}
      <div className="absolute top-4 right-4 flex gap-2">
        <div className="h-9 w-24 rounded-lg bg-white/80 dark:bg-slate-700/80 shadow-sm" />
        <div className="h-9 w-9 rounded-lg bg-white/80 dark:bg-slate-700/80 shadow-sm" />
      </div>

      {/* Bottom-right zoom controls */}
      <div className="absolute bottom-6 right-4 flex flex-col gap-1.5">
        <div className="h-8 w-8 rounded-md bg-white/80 dark:bg-slate-700/80 shadow-sm" />
        <div className="h-8 w-8 rounded-md bg-white/80 dark:bg-slate-700/80 shadow-sm" />
      </div>
    </div>
  );

  if (mapOnly) {
    return mapBox;
  }

  return (
    <div className="p-4 space-y-4" aria-busy="true" aria-label="Loading washroom map">
      <div className={`h-7 w-44 ${pulseBlock}`} />
      <div className={`h-12 w-full rounded-lg ${pulseBlock}`} />
      <div className={`h-4 w-52 ${pulseBlock}`} />
      {mapBox}
    </div>
  );
}
