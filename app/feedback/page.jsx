"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import UserReviewForm from "./components/UserReviewForm";

function GenericFeedbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const rawCompanyId = searchParams.get("companyId");
  const compMatch = rawCompanyId ? rawCompanyId.toString().match(/\d+/) : null;
  const companyId = compMatch ? compMatch[0] : null;

  // If this belongs to Tadoba (Company ID 95), redirect to Tadoba custom form
  useEffect(() => {
    if (companyId === "95") {
      const params = new URLSearchParams(searchParams.toString());
      router.replace(`/feedback/tadoba?${params.toString()}`);
    }
  }, [companyId, searchParams, router]);

  if (companyId === "95") {
    return (
      <div className="min-h-screen bg-[#faf8f4] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-[#284e3a]">
          <div className="w-6 h-6 border-2 border-[#284e3a]/20 border-t-[#284e3a] rounded-full animate-spin" />
          <span className="text-sm font-semibold">
            Redirecting to Tadoba Review...
          </span>
        </div>
      </div>
    );
  }

  return <UserReviewForm />;
}

export default function GenericFeedbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="flex items-center gap-2.5 text-slate-600 text-sm font-semibold">
            <div className="w-5 h-5 border-2 border-slate-300 border-t-[#00A3E0] rounded-full animate-spin" />
            <span>Loading Feedback Portal...</span>
          </div>
        </div>
      }
    >
      <GenericFeedbackContent />
    </Suspense>
  );
}
