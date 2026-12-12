import React from "react";

const TABLE_ROWS = Array.from({ length: 7 });
const TREE_BRANCHES = Array.from({ length: 3 });

/**
 * Skeleton placeholder for the Location Hierarchy (/location-types) map & table views.
 */
export default function LocationTypesSkeleton({ mode = "map" }) {
  const pulseBlock = "animate-pulse rounded bg-slate-200/80 dark:bg-slate-700/60";

  if (mode === "table") {
    return (
      <>
        {TABLE_ROWS.map((_, idx) => (
          <tr key={idx} className="border-t border-border/50">
            <td className="px-6 py-4">
              <div className={`h-4 w-10 ${pulseBlock}`} />
            </td>
            <td className="px-6 py-4">
              <div className={`h-4 w-36 ${pulseBlock}`} />
            </td>
            <td className="px-6 py-4">
              <div className={`h-6 w-24 rounded-md ${pulseBlock}`} />
            </td>
            <td className="px-6 py-4">
              <div className={`h-6 w-14 mx-auto rounded-full ${pulseBlock}`} />
            </td>
            <td className="px-6 py-4">
              <div className={`h-7 w-20 mx-auto rounded-lg ${pulseBlock}`} />
            </td>
            <td className="px-6 py-4">
              <div className="flex justify-center gap-2">
                <div className={`h-7 w-7 rounded-lg ${pulseBlock}`} />
                <div className={`h-7 w-7 rounded-lg ${pulseBlock}`} />
              </div>
            </td>
          </tr>
        ))}
      </>
    );
  }

  return (
    <div
      className="h-full w-full p-6 flex flex-col items-center justify-center gap-8 overflow-hidden"
      aria-busy="true"
      aria-label="Loading location hierarchy map"
    >
      {/* Root Organization Node */}
      <div className="rounded-2xl border border-border bg-background p-4 w-60 shadow-xs space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-lg ${pulseBlock}`} />
          <div className="space-y-1.5 flex-1">
            <div className={`h-3.5 w-28 ${pulseBlock}`} />
            <div className={`h-2.5 w-20 ${pulseBlock}`} />
          </div>
        </div>
      </div>

      {/* Connector Line */}
      <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 animate-pulse" />

      {/* Zone Branch Nodes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-4xl">
        {TREE_BRANCHES.map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-border bg-background p-4 shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className={`h-4 w-28 ${pulseBlock}`} />
              <div className={`h-5 w-12 rounded-full ${pulseBlock}`} />
            </div>
            <div className="space-y-2 pt-2 border-t border-border/60">
              <div className={`h-8 w-full rounded-lg ${pulseBlock}`} />
              <div className={`h-8 w-5/6 rounded-lg ${pulseBlock}`} />
              <div className={`h-8 w-4/5 rounded-lg ${pulseBlock}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
