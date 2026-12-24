import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function CompaniesHeader() {
  const router = useRouter();

  return (
    <div className="flex items-start gap-3">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="Go back"
        className="
          mt-1 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center
          rounded-full border border-[#E5E7EB] bg-[#FFFFFF] text-[#2D3436]
          transition hover:bg-[#F8FAFC]
          focus:outline-none focus:ring-2 focus:ring-[#5B4BD6] focus:ring-offset-2 focus:ring-offset-[#FFFFFF]
          dark:border-[#1E293B] dark:bg-[#0F172A] dark:text-[#F8FAFC]
          dark:hover:bg-[#1E293B]/60
          dark:focus:ring-[#00D2D3] dark:focus:ring-offset-[#020617]
        "
      >
        <ArrowLeft size={18} strokeWidth={1.75} />
      </button>

      <div>
        <h1 className="text-2xl font-bold leading-8 tracking-[-0.02em] text-[#2D3436] dark:text-[#F8FAFC]">
          Organizations
        </h1>
        <p className="mt-1 text-[16px] font-normal leading-[24px] text-[#475569] dark:text-[#94A3B8]">
          Manage every registered organization in one view.
        </p>
        {/* Signature brand gradient — thin 3px accent bar only */}
        <div
          className="mt-3 h-[3px] w-16 rounded-full bg-gradient-to-r from-[#6C5CE7] to-[#00D2D3]"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
