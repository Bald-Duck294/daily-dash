"use client";

import React, { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import {
  FileDown,
  Sliders,
  CalendarOff,
  CheckCircle2,
  Receipt,
  Scale,
  MapPin,
  AlertTriangle,
  Lock,
} from "lucide-react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import { useCompaniesDropdown } from "@/features/dropdownList/dropdownlist.query";
import { useCompanyId } from "@/providers/CompanyProvider";
import {
  getTodayDateString,
  clampStartDate,
  clampEndDate,
} from "@/shared/utils/dateFilterUtils";
import { useFacilityCompanies } from "@/features/facilityCompany/facilityCompany.queries";
import { useCompanyFeatures } from "@/features/featureManagement/featureManagement.queries";
import {
  useFacilitySlaContracts,
  useShadowBill,
  useFacilityExclusions,
  useSaveFacilityContract,
  useCreateExclusion,
  useDeleteExclusion,
  useFinalizeFacilityBill,
  useFacilityBills,
  useFacilityDisputes,
  useCreateFacilityDispute,
  useResolveFacilityDispute,
  useWithdrawFacilityDispute,
} from "@/features/facilitySla/facilitySla.queries";
import { FacilitySlaApi } from "@/features/facilitySla/facilitySla.api";
import Loader from "@/components/ui/Loader";
import BillingKpiCards from "./components/BillingKpiCards";
import DeductionWaterfallChart from "./components/DeductionWaterfallChart";
import WashroomPayoutBars from "./components/WashroomPayoutBars";
import ShadowBillTable from "./components/ShadowBillTable";
import BudgetCalibrationDrawer, {
  DEFAULT_SCORE_BANDS,
  DEFAULT_FREQUENCY_BANDS,
} from "./components/BudgetCalibrationDrawer";
import ExclusionCalendarModal from "./components/ExclusionCalendarModal";
import DisputesSection from "./components/DisputesSection";

export default function SlaBillingPage() {
  const { user } = useSelector((state) => state.auth);
  const { companyId: contextCompanyId } = useCompanyId();
  const roleId = Number(user?.role_id);
  const isSuperAdmin = roleId === 1;
  const isAdmin = roleId === 1 || roleId === 2;
  const isFacilityRole = roleId === 7 || roleId === 8;
  const userPermissions = user?.role?.permissions || [];
  const hasPenaltyViewPermission =
    isAdmin ||
    isFacilityRole ||
    userPermissions.includes("sla_penalty.view");

  const { data: companies = [] } = useCompaniesDropdown();
  const [selectedCompanyId, setSelectedCompanyId] = useState("");

  const effectiveCompanyId = isSuperAdmin
    ? selectedCompanyId ||
      (contextCompanyId ? String(contextCompanyId) : "") ||
      (companies?.[0]?.id ? String(companies[0].id) : "")
    : contextCompanyId
      ? String(contextCompanyId)
      : user?.company_id
        ? String(user.company_id)
        : "";

  const now = useMemo(() => new Date(), []);
  const [startDate, setStartDate] = useState(() =>
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
      .toISOString()
      .slice(0, 10),
  );
  const [endDate, setEndDate] = useState(() => now.toISOString().slice(0, 10));
  const [facilityCompanyId, setFacilityCompanyId] = useState("");
  const [shadowModeOverride, setShadowModeOverride] = useState(null);
  const [isCalibrationOpen, setIsCalibrationOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState("budgets");
  const [isExclusionsOpen, setIsExclusionsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [activeTab, setActiveTab] = useState("billing");

  const { data: companyFeaturesData, isLoading: featuresLoading } =
    useCompanyFeatures(effectiveCompanyId, Boolean(effectiveCompanyId));
  const isSlaModuleEnabled =
    isSuperAdmin ||
    Boolean(
      companyFeaturesData?.modules?.sla_penalty ??
        companyFeaturesData?.features?.sla_rules,
    );

  const { data: facilityRes } = useFacilityCompanies(effectiveCompanyId);
  const facilityCompanies = facilityRes?.data || [];

  const { data: contracts = [] } = useFacilitySlaContracts(effectiveCompanyId);
  const activeContract = useMemo(() => {
    if (!Array.isArray(contracts) || contracts.length === 0) return null;
    if (facilityCompanyId) {
      return (
        contracts.find(
          (c) => String(c.facility_company_id) === String(facilityCompanyId),
        ) ||
        contracts.find((c) => !c.facility_company_id) ||
        null
      );
    }
    return contracts.find((c) => !c.facility_company_id) || contracts[0] || null;
  }, [contracts, facilityCompanyId]);

  const activeScoreBands = useMemo(
    () =>
      Array.isArray(activeContract?.score_bands) &&
      activeContract.score_bands.length > 0
        ? activeContract.score_bands
        : DEFAULT_SCORE_BANDS,
    [activeContract],
  );

  const activeFreqBands = useMemo(
    () =>
      activeContract?.frequency_bands &&
      typeof activeContract.frequency_bands === "object"
        ? { ...DEFAULT_FREQUENCY_BANDS, ...activeContract.frequency_bands }
        : DEFAULT_FREQUENCY_BANDS,
    [activeContract],
  );

  const billParams = useMemo(
    () => ({
      companyId: effectiveCompanyId,
      facilityCompanyId: facilityCompanyId || null,
      contractId: activeContract?.id || null,
      start: startDate,
      end: endDate,
      shadowMode: shadowModeOverride,
    }),
    [
      effectiveCompanyId,
      facilityCompanyId,
      activeContract?.id,
      startDate,
      endDate,
      shadowModeOverride,
    ],
  );

  const { data: billData, isLoading } = useShadowBill(billParams);
  const { data: exclusions = [] } = useFacilityExclusions({
    companyId: effectiveCompanyId,
    start: startDate,
    end: endDate,
  });

  const saveContractMutation = useSaveFacilityContract();
  const createExclusionMutation = useCreateExclusion();
  const deleteExclusionMutation = useDeleteExclusion();
  const finalizeBillMutation = useFinalizeFacilityBill();

  const { data: bills = [] } = useFacilityBills({
    companyId: effectiveCompanyId,
    facilityCompanyId: isAdmin ? facilityCompanyId || null : null,
  });
  const { data: disputes = [] } = useFacilityDisputes({
    companyId: effectiveCompanyId,
    facilityCompanyId: isAdmin ? facilityCompanyId || null : null,
  });
  const createDisputeMutation = useCreateFacilityDispute();
  const resolveDisputeMutation = useResolveFacilityDispute();
  const withdrawDisputeMutation = useWithdrawFacilityDispute();

  const openDisputesCount = useMemo(
    () =>
      disputes.filter(
        (d) => d.status === "OPEN" || d.status === "UNDER_REVIEW",
      ).length,
    [disputes],
  );

  const handleCreateDispute = async ({ billId, payload }) => {
    try {
      await createDisputeMutation.mutateAsync({ billId, payload });
      toast.success("Penalty refusal / dispute submitted");
    } catch (err) {
      toast.error(err.message || "Failed to submit dispute");
    }
  };

  const handleResolveDispute = async ({ disputeId, payload }) => {
    try {
      await resolveDisputeMutation.mutateAsync({ disputeId, payload });
      toast.success("Dispute resolution saved");
    } catch (err) {
      toast.error(err.message || "Failed to resolve dispute");
    }
  };

  const handleWithdrawDispute = async ({ disputeId, companyId }) => {
    try {
      await withdrawDisputeMutation.mutateAsync({ disputeId, companyId });
      toast.success("Dispute withdrawn");
    } catch (err) {
      toast.error(err.message || "Failed to withdraw dispute");
    }
  };

  const handleSaveContract = async (payload) => {
    try {
      await saveContractMutation.mutateAsync(payload);
      toast.success("Contract & washroom budgets calibrated");
      setIsCalibrationOpen(false);
      setShadowModeOverride(null);
    } catch (err) {
      toast.error(err.message || "Failed to save contract");
    }
  };

  const handleCreateExclusion = async (payload) => {
    try {
      await createExclusionMutation.mutateAsync(payload);
      toast.success("Exclusion day logged");
    } catch (err) {
      toast.error(err.message || "Failed to add exclusion");
    }
  };

  const handleDeleteExclusion = async (id) => {
    try {
      await deleteExclusionMutation.mutateAsync({
        id,
        companyId: effectiveCompanyId,
      });
      toast.success("Exclusion day removed");
    } catch (err) {
      toast.error(err.message || "Failed to remove exclusion");
    }
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      const res = await FacilitySlaApi.downloadShadowBillPdf(billParams);
      if (!res.success) throw new Error(res.error);
      const url = window.URL.createObjectURL(res.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `SaafAI_Shadow_Bill_${startDate}_to_${endDate}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Shadow Bill PDF downloaded");
    } catch (err) {
      toast.error(err.message || "Failed to export PDF");
    } finally {
      setIsExporting(false);
    }
  };

  const handleFinalize = async () => {
    try {
      await finalizeBillMutation.mutateAsync({
        company_id: effectiveCompanyId,
        facility_company_id: facilityCompanyId || null,
        contract_id: activeContract?.id || null,
        start: startDate,
        end: endDate,
        shadow_mode: shadowModeOverride,
      });
      toast.success("Monthly bill snapshot finalized");
    } catch (err) {
      toast.error(err.message || "Failed to finalize bill");
    }
  };

  if (user && !hasPenaltyViewPermission) {
    return (
      <div className="p-8 max-w-3xl mx-auto">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3 shadow-sm">
          <Lock className="h-10 w-10 text-rose-400 mx-auto" />
          <h1 className="text-lg font-semibold text-slate-900">
            Access Restricted
          </h1>
          <p className="text-sm text-slate-500">
            You do not have permission (<code>sla_penalty.view</code>) to view
            the SLA Penalty &amp; Billing module.
          </p>
        </div>
      </div>
    );
  }

  if (!isSuperAdmin && !featuresLoading && companyFeaturesData && !isSlaModuleEnabled) {
    return (
      <div className="p-8 max-w-3xl mx-auto">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3 shadow-sm">
          <Lock className="h-10 w-10 text-slate-400 mx-auto" />
          <h1 className="text-lg font-semibold text-slate-900">
            SLA Penalty Module Disabled
          </h1>
          <p className="text-sm text-slate-500">
            The SLA Penalty &amp; Facility Billing module is not enabled for this
            organization. Contact your Super Admin to enable it.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <div className="px-6 pt-2 pb-6 md:-mt-2 max-w-7xl mx-auto space-y-5">
      <Toaster position="top-right" />

      {isSuperAdmin && !featuresLoading && companyFeaturesData && !isSlaModuleEnabled && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800 flex items-center justify-between gap-3">
          <span>
            Note: <strong>SLA Penalty</strong> is currently turned OFF for this organization in Feature Management (visible to Super Admin only).
          </span>
          <Link
            href="/feature-management"
            className="underline font-semibold whitespace-nowrap hover:text-amber-900"
          >
            Open Feature Management
          </Link>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Receipt className="h-6 w-6 text-indigo-600" />
            <h1 className="text-2xl font-bold text-slate-900">
              Facility SLA &amp; Penalty Billing
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Track washroom hygiene scores, cleaning frequency deductions, and contractor penalty bills.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <>
              <button
                onClick={() => setIsExclusionsOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <CalendarOff className="h-4 w-4 text-amber-600" />
                Exclusions ({exclusions.length})
              </button>

              <button
                onClick={() => {
                  setDrawerTab("rules");
                  setIsCalibrationOpen(true);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Scale className="h-4 w-4 text-indigo-600" />
                SLA Rules
              </button>

              <button
                onClick={() => {
                  setDrawerTab("budgets");
                  setIsCalibrationOpen(true);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Sliders className="h-4 w-4 text-indigo-600" />
                Budget Calibration
              </button>

              <button
                onClick={handleFinalize}
                disabled={finalizeBillMutation.isPending || !effectiveCompanyId}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-emerald-300 bg-emerald-50 text-sm font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                title="Lock this period's deductions and issue the official penalty bill to the facility contractor"
              >
                <CheckCircle2 className="h-4 w-4" />
                Issue Penalty Bill
              </button>
            </>
          )}

          <button
            onClick={handleExportPdf}
            disabled={isExporting || !effectiveCompanyId}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <FileDown className="h-4 w-4" />
            {isExporting ? "Generating..." : "Export Penalty Bill PDF"}
          </button>
        </div>
      </div>

      {/* Tabs: Live Penalty Preview vs Finalized Bills & Disputes */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("billing")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "billing"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Live Penalty Preview
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("disputes")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "disputes"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          Finalized Bills &amp; Disputes
          {openDisputesCount > 0 && (
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
              {openDisputesCount}
            </span>
          )}
        </button>
      </div>

      {activeTab === "disputes" ? (
        <DisputesSection
          companyId={effectiveCompanyId}
          bills={bills}
          disputes={disputes}
          isAdmin={isAdmin}
          isFacilityRole={isFacilityRole}
          onCreateDispute={handleCreateDispute}
          onResolveDispute={handleResolveDispute}
          onWithdrawDispute={handleWithdrawDispute}
          isSubmitting={
            createDisputeMutation.isPending ||
            resolveDisputeMutation.isPending ||
            withdrawDisputeMutation.isPending
          }
        />
      ) : (
        <>

      {/* Filters Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">

        {isAdmin && (
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Facility Contractor
            </label>
            <select
              value={facilityCompanyId}
              onChange={(e) => setFacilityCompanyId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="">All Contractors / Company-Wide</option>
              {facilityCompanies.map((fc) => (
                <option key={fc.id} value={String(fc.id)}>
                  {fc.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Period Start
          </label>
          <input
            type="date"
            value={startDate}
            max={
              endDate && endDate < getTodayDateString()
                ? endDate
                : getTodayDateString()
            }
            onChange={(e) =>
              setStartDate(clampStartDate(e.target.value, endDate))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Period End
          </label>
          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            max={getTodayDateString()}
            onChange={(e) =>
              setEndDate(clampEndDate(e.target.value, startDate))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Billing View Mode
          </label>
          <select
            value={
              shadowModeOverride === null
                ? "contract"
                : shadowModeOverride
                  ? "shadow"
                  : "budget"
            }
            onChange={(e) => {
              const val = e.target.value;
              setShadowModeOverride(
                val === "contract" ? null : val === "shadow",
              );
            }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="contract">Contract Default</option>
            <option value="shadow">Test Mode (₹100 / Washroom)</option>
            <option value="budget">Actual Contract Budget</option>
          </select>
        </div>
      </div>

      {/* Active Contract & SLA Rules Summary */}
      <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
              Active Rules:
            </span>
            <span className="text-xs font-semibold text-slate-800 bg-white px-2.5 py-0.5 rounded-md border border-indigo-200">
              {activeContract?.name || "Default Penalty Rules"}
            </span>
            {activeContract?.is_shadow_mode || !activeContract ? (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                Test Mode (₹100/washroom)
              </span>
            ) : (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                Budget: ₹{Number(activeContract.total_monthly_budget || 0).toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="font-medium text-slate-700">Score Payouts:</span>
            {activeScoreBands.map((b, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded bg-white border border-slate-200 font-medium"
              >
                &ge;{b.minScore}: {b.payoutPct}%
              </span>
            ))}
            <span className="text-slate-400">|</span>
            <span className="font-medium text-slate-700">Cleaning Days:</span>
            <span>
              &ge;{activeFreqBands.fullMinPct}%: 0% &bull; &ge;{activeFreqBands.minorMinPct}%: -{activeFreqBands.minorDeductionPct}% &bull; &ge;{activeFreqBands.moderateMinPct}%: -{activeFreqBands.moderateDeductionPct}% &bull; &lt;{activeFreqBands.proRataCutoffPct}%: Paid by Days
            </span>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setDrawerTab("rules");
              setIsCalibrationOpen(true);
            }}
            className="self-start lg:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-indigo-200 text-xs font-semibold text-indigo-700 hover:bg-indigo-100/60"
          >
            <Scale className="h-3.5 w-3.5" />
            Edit Rules &amp; Bands
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Loader />
        </div>
      ) : (
        <>
          <BillingKpiCards kpis={billData?.kpis} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DeductionWaterfallChart waterfall={billData?.waterfall} />
            <WashroomPayoutBars lineItems={billData?.lineItems} />
          </div>

          <ShadowBillTable lineItems={billData?.lineItems} />
        </>
      )}
        </>
      )}

      {isCalibrationOpen && (
        <BudgetCalibrationDrawer
          key={`${activeContract?.id || "new"}-${facilityCompanyId || "all"}-${drawerTab}`}
          isOpen={isCalibrationOpen}
          initialTab={drawerTab}
          onClose={() => setIsCalibrationOpen(false)}
          companyId={effectiveCompanyId}
          facilityCompanyId={facilityCompanyId}
          contract={activeContract}
          lineItems={billData?.lineItems || []}
          onSaveContract={handleSaveContract}
          isSaving={saveContractMutation.isPending}
        />
      )}

      <ExclusionCalendarModal
        isOpen={isExclusionsOpen}
        onClose={() => setIsExclusionsOpen(false)}
        companyId={effectiveCompanyId}
        lineItems={billData?.lineItems || []}
        exclusions={exclusions}
        onCreateExclusion={handleCreateExclusion}
        onDeleteExclusion={handleDeleteExclusion}
        isSaving={createExclusionMutation.isPending}
      />
      </div>
    </div>
  );
}
