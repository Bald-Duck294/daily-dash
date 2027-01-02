"use client";

import { useRouter, useSearchParams } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import { ArrowLeft } from "lucide-react";

import UserForm from "../components/UserForm";
import { useCompanyId } from "@/providers/CompanyProvider";
import QuotaLimitBanner from "@/features/systemLimits/components/QuotaLimitBanner";
import { usePermissions } from "@/shared/hooks/usePermission";
import { useRequirePermission } from "@/shared/hooks/useRequirePermission";
import { MODULES } from "@/shared/constants/permissions";

// TanStack Query hooks
import { useCreateUser } from "@/features/users/users.queries";
// ✅ IMPORT THE OPTIMIZED DROPDOWN HOOK
import { useDropdownLocations } from "@/features/dropdownList/dropdownlist.query"; 

export default function AddUserPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { companyId } = useCompanyId();
  const queryCompanyId = searchParams?.get("companyId");
  const effectiveCompanyId = queryCompanyId || companyId;

  useRequirePermission(MODULES.USERS);

  const { canAdd } = usePermissions();
  const canAddUser = canAdd(MODULES.USERS);

  // Initialize the mutation
  const createUserMutation = useCreateUser();

  // ✅ FETCH LOCATIONS FOR THE FORM DROPDOWN
  const { data: locationsResponse = [], isLoading: isLoadingLocations } = useDropdownLocations(effectiveCompanyId);

  // Safely extract the array to pass to the form
  const availableLocations = Array.isArray(locationsResponse)
    ? locationsResponse
    : (locationsResponse?.data || []);

  const handleAddUser = async (formData) => {
    // Ensure email is null instead of empty string
    if (formData.email === "" || (typeof formData.email === "string" && !formData.email.trim())) {
      formData.email = null;
    }

    const toastId = toast.loading("Creating user...");
    
    try {
      // Execute the mutation using mutateAsync so we can await its completion
      await createUserMutation.mutateAsync({ data: formData, companyId: effectiveCompanyId });

      toast.success("User created successfully!", { id: toastId });
      router.push(`/users?companyId=${effectiveCompanyId || ""}`);
    } catch (error) {
      // The custom hook throws the error, so we catch it here to update the toast
      toast.error(
        error?.response?.data?.message ||
          error.message ||
          "Failed to create user.",
        { id: toastId },
      );
    }
  };

  return (
    <>
      <Toaster position="top-center" />
      <div
        className="p-3 sm:p-4 md:p-5 min-h-screen"
        style={{ background: "var(--user-add-bg)" }}
      >
        <div className="max-w-3xl mx-auto">
          {/* Card with compact header */}
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              background: "var(--user-add-surface)",
              border: "1px solid var(--user-add-border)",
              boxShadow: "var(--user-add-shadow)",
            }}
          >
            {/* Header */}
            <div
              className="px-5 py-3.5 flex justify-between items-center"
              style={{
                background: "var(--user-add-header-bg)",
                borderBottom: "1px solid var(--user-add-header-border)",
              }}
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="cursor-pointer p-1 -ml-1 rounded-lg transition-colors"
                  style={{ color: "var(--user-add-back-text)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "var(--user-add-back-hover)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "var(--user-add-back-text)")
                  }
                  title="Go back"
                >
                  <ArrowLeft size={18} />
                </button>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ color: "var(--user-add-accent)" }}
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <line x1="19" x2="19" y1="8" y2="14" />
                  <line x1="22" x2="16" y1="11" y2="11" />
                </svg>

                <h1
                  className="text-base sm:text-lg font-extrabold tracking-tight"
                  style={{ color: "var(--user-add-title)" }}
                >
                  Add New User
                </h1>
              </div>

              <div
                className="h-2 w-2 rounded-full animate-pulse"
                style={{ background: "var(--user-add-success-dot)" }}
              />
            </div>

            {/* Form */}
            <div className="p-5 sm:p-6 space-y-4">
              <QuotaLimitBanner
                companyId={effectiveCompanyId}
                limitKeys={[
                  "MAX_USERS",
                  "MAX_ADMINS",
                  "MAX_CLEANERS",
                  "MAX_SUPERVISORS",
                ]}
              />
              {/* ✅ PASS LOCATIONS AND LOADING STATE DOWN AS PROPS */}
              <UserForm 
                onSubmit={handleAddUser} 
                canSubmit={canAddUser && !createUserMutation.isPending} 
                locations={availableLocations}
                isLoadingLocations={isLoadingLocations}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}