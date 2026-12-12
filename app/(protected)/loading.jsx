export default function Loading() {
  const pulseBlock = "animate-pulse rounded bg-slate-200/80 dark:bg-slate-700/60";

  return (
    <div className="min-h-screen p-4 sm:p-6 md:p-8" aria-busy="true" aria-label="Loading page">
      <div className="max-w-[1400px] mx-auto space-y-6">
        <div className="rounded-2xl p-5 bg-[var(--surface,#ffffff)] border border-[var(--border,#e5e7eb)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl shrink-0 ${pulseBlock}`} />
            <div className="space-y-2">
              <div className={`h-5 w-48 ${pulseBlock}`} />
              <div className={`h-3.5 w-64 ${pulseBlock}`} />
            </div>
          </div>
          <div className={`h-9 w-32 rounded-xl ${pulseBlock}`} />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-xl p-4 bg-[var(--surface,#ffffff)] border border-[var(--border,#e5e7eb)] space-y-2.5"
            >
              <div className={`h-3 w-24 ${pulseBlock}`} />
              <div className={`h-7 w-16 ${pulseBlock}`} />
            </div>
          ))}
        </div>

        <div className="rounded-2xl p-5 bg-[var(--surface,#ffffff)] border border-[var(--border,#e5e7eb)] space-y-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className={`h-10 w-full rounded-lg ${pulseBlock}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
