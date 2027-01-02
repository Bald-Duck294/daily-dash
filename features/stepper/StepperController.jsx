"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { AlertTriangle, X } from "lucide-react";
import { useDeployWorkspace } from "./queries/workspace.queries";
import { buildDeploymentPayload } from "./utils/payloadBuilder";

import StepperNav from "./components/StepperNav";
import LimitsStep from "./components/setup/LimitsStep";
import HierarchyStep from "./components/setup/HierarchyStep";
import WashroomsStep from "./components/setup/WashroomsStep";
import UsersStep from "./components/setup/UsersStep";
import AppPreviewStep from "./components/setup/AppPreviewStep";
import { StorageManager } from "@/shared/utils/storageManager";

const STEP_NAME_TO_NUMBER = {
  limits: 1,
  hierarchy: 2,
  washrooms: 3,
  users: 4,
  preview: 5,
};

export default function StepperController() {
  const router = useRouter();
  const { user } = useSelector((state) => state.auth) || {};
  const isSuperAdmin = Number(user?.role_id) === 1;

  const [isLoaded, setIsLoaded] = useState(false);
  const [isDraftLoaded, setIsDraftLoaded] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [limitBanner, setLimitBanner] = useState(null);
  const [workspaceDraft, setWorkspaceDraft] = useState({
    limits: [],
    hierarchy: [],
    washrooms: [],
    users: [],
  });

  const deployMutation = useDeployWorkspace();

  // ─── 1. LOAD DRAFT ON MOUNT ─────────────────────────────────────
  useEffect(() => {
    StorageManager.purgeLegacyDrafts();
    if (!user) return;

    if (user?.company?.is_onboarding_completed) {
      if (user.company_id) {
        StorageManager.clearWorkspaceDraft(user.company_id);
      }
      router.replace(`/clientDashboard/${user.company_id}`);
      return;
    }

    if (user.company_id) {
      const parsed = StorageManager.loadWorkspaceDraft(user.company_id);
      if (parsed) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setWorkspaceDraft({
          // Non-Super-Admins must always use live DB limits, never cached localStorage limits
          limits: isSuperAdmin ? parsed.workspaceDraft?.limits || [] : [],
          hierarchy: parsed.workspaceDraft?.hierarchy || [],
          washrooms: parsed.workspaceDraft?.washrooms || [],
          users: parsed.workspaceDraft?.users || [],
        });
        setCurrentStep(parsed.currentStep || 1);
        setIsDraftLoaded(true);
      }
    }
    setIsLoaded(true);
  }, [user, router]);

  // ─── 2. SAVE DRAFT ON CHANGE ────────────────────────────────────
  useEffect(() => {
    if (isLoaded && currentStep < 6 && user?.company_id) {
      StorageManager.saveWorkspaceDraft(
        user.company_id,
        currentStep,
        workspaceDraft,
      );
    }
  }, [workspaceDraft, currentStep, isLoaded, user?.company_id]);

  const updateDraft = (key, data) => {
    setWorkspaceDraft((prev) => ({ ...prev, [key]: data }));
  };

  const handleNextStep = (stepData, dataKey) => {
    if (dataKey) updateDraft(dataKey, stepData);
    setLimitBanner(null);
    if (currentStep < 5) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Triggered by AppPreviewStep
  const handleDeploy = () => {
    setLimitBanner(null);
    const payload = buildDeploymentPayload(workspaceDraft);

    if (isSuperAdmin && Array.isArray(workspaceDraft.limits) && workspaceDraft.limits.length > 0) {
      payload.limits = workspaceDraft.limits.map((l) => ({
        limit_key: l.limit_key,
        limit_value: Number(l.limit_value ?? 0),
        is_enabled: Boolean(l.is_enabled),
      }));
    }

    deployMutation.mutate(payload, {
      onSuccess: () => {
        if (user?.company_id) {
          StorageManager.clearWorkspaceDraft(user.company_id);
        }
      },
      onError: (err) => {
        const resData = err?.response?.data;
        if (
          resData?.code === "LIMIT_REACHED" ||
          resData?.code === "QUOTA_EXCEEDED"
        ) {
          const targetStep =
            STEP_NAME_TO_NUMBER[resData?.step] ||
            (resData?.limit_key === "MAX_WASHROOMS" ? 3 : 4);
          setLimitBanner({
            limit_key: resData?.limit_key || "QUOTA",
            limit_value: resData?.limit_value,
            attempted_value: resData?.attempted_value,
            message: resData?.message || "Workspace quota exceeded.",
          });
          setCurrentStep(targetStep);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      },
    });
  };

  if (!isLoaded) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-[#F5F7FA]">
        <div className="text-[#1F4E79] font-bold animate-pulse text-lg">
          Loading Workspace Setup...
        </div>
      </div>
    );
  }

  const limits = workspaceDraft.limits || [];
  const hierarchy = workspaceDraft.hierarchy || [];
  const washrooms = workspaceDraft.washrooms || [];
  const users = workspaceDraft.users || [];

  return (
    <div className="w-full min-h-screen bg-[#F5F7FA] flex flex-col">
      {currentStep < 5 && (
        <StepperNav
          currentStep={currentStep}
          onStepChange={(id) => {
            setCurrentStep(id);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}

      {limitBanner && currentStep < 5 && (
        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-4">
          <div className="bg-red-50 border border-red-300 rounded-xl p-4 flex items-start justify-between gap-4 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="text-sm text-red-900">
                <div className="font-bold">
                  Limit Violation: {limitBanner.limit_key}
                  {limitBanner.limit_value !== undefined &&
                    ` (Allowed: ${limitBanner.limit_value}${
                      limitBanner.attempted_value !== undefined
                        ? `, Attempted: ${limitBanner.attempted_value}`
                        : ""
                    })`}
                </div>
                <p className="text-red-800 mt-0.5">{limitBanner.message}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLimitBanner(null)}
              className="p-1 text-red-500 hover:text-red-700 rounded-md"
              aria-label="Dismiss limit alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main
        className={`flex-1 w-full max-w-7xl mx-auto ${currentStep < 5 ? "p-4 md:p-6 lg:p-8" : ""}`}
      >
        {currentStep === 1 && (
          <LimitsStep
            companyId={user?.company_id}
            userRoleId={user?.role_id}
            limits={limits}
            onChange={(updatedLimits) => updateDraft("limits", updatedLimits)}
            onNext={(stepLimits) => handleNextStep(stepLimits, "limits")}
          />
        )}
        {currentStep === 2 && (
          <HierarchyStep
            nodes={hierarchy}
            isDraftLoaded={isDraftLoaded}
            companyProfile={user?.company || user?.companies || {}}
            onChange={(updatedNodes) => updateDraft("hierarchy", updatedNodes)}
            onNext={(nodes) => handleNextStep(nodes, "hierarchy")}
            onBack={handlePrevStep}
          />
        )}
        {currentStep === 3 && (
          <WashroomsStep
            nodes={hierarchy}
            washrooms={washrooms}
            limits={limits}
            onNext={(data) => handleNextStep(data, "washrooms")}
            onBack={handlePrevStep}
          />
        )}
        {currentStep === 4 && (
          <UsersStep
            nodes={hierarchy}
            washrooms={washrooms}
            users={users}
            limits={limits}
            userRoleId={user?.role_id}
            onNext={(data) => handleNextStep(data, "users")}
            onBack={handlePrevStep}
          />
        )}
        {currentStep === 5 && (
          <AppPreviewStep
            summary={{
              zones:
                hierarchy.filter((n) => n.type === "zone").length ||
                hierarchy.length,
              staff: users.length,
              washrooms: washrooms.length,
              cleaners: users.filter((u) => u.role === "cleaner").length,
            }}
            isLoading={deployMutation.isPending}
            isSuccess={deployMutation.isSuccess}
            isError={deployMutation.isError}
            error={deployMutation.error}
            resetMutation={deployMutation.reset}
            washroom_data={washrooms}
            onDeploy={handleDeploy}
            onBack={handlePrevStep}
            users={users}
          />
        )}
      </main>
    </div>
  );
}
