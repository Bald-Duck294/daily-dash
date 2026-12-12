import React from "react";

const MATRIX_ROWS = Array.from({ length: 8 });
const DATE_COLS = Array.from({ length: 5 });

/**
 * Skeleton placeholder for Attendance Matrix and On-Duty List views.
 */
export default function AttendanceSkeleton({ mode = "matrix" }) {
  const pulseBlock = "animate-pulse rounded bg-slate-200/80 dark:bg-slate-700/60";

  if (mode === "list") {
    return (
      <div
        className="w-full bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden divide-y divide-slate-200 dark:divide-slate-800"
        aria-busy="true"
        aria-label="Loading on-duty list"
      >
        {MATRIX_ROWS.map((_, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-4 px-5 py-4 items-center">
            <div className="col-span-4 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-full shrink-0 ${pulseBlock}`} />
              <div className="space-y-1.5 flex-1">
                <div className={`h-3.5 w-32 ${pulseBlock}`} />
                <div className={`h-3 w-20 ${pulseBlock}`} />
              </div>
            </div>
            <div className="col-span-3">
              <div className={`h-4 w-36 ${pulseBlock}`} />
            </div>
            <div className="col-span-3">
              <div className={`h-6 w-24 rounded-full ${pulseBlock}`} />
            </div>
            <div className="col-span-2 flex justify-end">
              <div className={`h-4 w-16 ${pulseBlock}`} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="w-full bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden"
      aria-busy="true"
      aria-label="Loading attendance matrix"
    >
      {/* Matrix Header Skeleton */}
      <div className="grid grid-cols-12 gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
        <div className={`col-span-4 h-4 w-32 ${pulseBlock}`} />
        <div className="col-span-8 grid grid-cols-5 gap-3">
          {DATE_COLS.map((_, idx) => (
            <div key={idx} className={`h-4 w-16 mx-auto ${pulseBlock}`} />
          ))}
        </div>
      </div>

      {/* Matrix Rows Skeleton */}
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {MATRIX_ROWS.map((_, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-3 px-5 py-3.5 items-center">
            <div className="col-span-4 flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full shrink-0 ${pulseBlock}`} />
              <div className="space-y-1.5 flex-1">
                <div className={`h-3.5 w-28 ${pulseBlock}`} />
                <div className={`h-2.5 w-20 ${pulseBlock}`} />
              </div>
            </div>
            <div className="col-span-8 grid grid-cols-5 gap-3">
              {DATE_COLS.map((_, cIdx) => (
                <div key={cIdx} className={`h-7 w-16 mx-auto rounded-md ${pulseBlock}`} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
