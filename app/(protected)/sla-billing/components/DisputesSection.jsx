"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Undo2,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";

const REASON_LABELS = {
  UNLOGGED_EXCLUSION: "Unlogged Closure / Water Outage",
  AI_SCORE_CHALLENGE: "Disputed AI Hygiene Score",
  SHARED_ACCESS_BLOCKED: "Access Blocked / External Event",
  BUDGET_MISMATCH: "Contract / Budget Mismatch",
  OTHER: "Other Reason",
};

const STATUS_BADGES = {
  FINALIZED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  DISPUTED: "bg-amber-50 text-amber-700 border-amber-200",
  SETTLED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  OPEN: "bg-amber-50 text-amber-700 border-amber-200",
  UNDER_REVIEW: "bg-blue-50 text-blue-700 border-blue-200",
  APPROVED_FULL: "bg-emerald-50 text-emerald-700 border-emerald-200",
  APPROVED_PARTIAL: "bg-teal-50 text-teal-700 border-teal-200",
  REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
  WITHDRAWN: "bg-slate-100 text-slate-600 border-slate-200",
};

const formatRs = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function DisputesSection({
  companyId,
  bills = [],
  disputes = [],
  isAdmin = false,
  isFacilityRole = false,
  onCreateDispute,
  onResolveDispute,
  onWithdrawDispute,
  isSubmitting = false,
}) {
  const [expandedBillId, setExpandedBillId] = useState(
    bills?.[0]?.id ? String(bills[0].id) : null,
  );
  const [refuseModal, setRefuseModal] = useState(null); // { billId, lineItem? }
  const [reasonCategory, setReasonCategory] = useState("UNLOGGED_EXCLUSION");
  const [description, setDescription] = useState("");
  const [exclusionDatesText, setExclusionDatesText] = useState("");

  const [resolveModal, setResolveModal] = useState(null); // dispute
  const [resolution, setResolution] = useState("APPROVED_FULL");
  const [waivedAmount, setWaivedAmount] = useState("");
  const [reviewerNotes, setReviewerNotes] = useState("");

  const openRefuseModal = (bill, lineItem = null) => {
    setRefuseModal({ bill, lineItem });
    setReasonCategory("UNLOGGED_EXCLUSION");
    setDescription("");
    setExclusionDatesText("");
  };

  const handleRefuseSubmit = async (e) => {
    e.preventDefault();
    if (!refuseModal || !description.trim()) return;
    const requestedDates = exclusionDatesText
      .split(",")
      .map((s) => s.trim())
      .filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s));

    await onCreateDispute({
      billId: refuseModal.bill.id,
      payload: {
        company_id: companyId,
        line_item_id: refuseModal.lineItem?.id || null,
        reason_category: reasonCategory,
        description: description.trim(),
        requested_exclusion_dates: requestedDates,
      },
    });
    setRefuseModal(null);
  };

  const openResolveModal = (dispute, defaultResolution = "APPROVED_FULL") => {
    setResolveModal(dispute);
    setResolution(defaultResolution);
    setWaivedAmount(String(dispute.disputed_amount || 0));
    setReviewerNotes("");
  };

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!resolveModal) return;
    await onResolveDispute({
      disputeId: resolveModal.id,
      payload: {
        company_id: companyId,
        resolution,
        waived_amount:
          resolution === "APPROVED_PARTIAL" ? Number(waivedAmount || 0) : null,
        reviewer_notes: reviewerNotes.trim(),
      },
    });
    setResolveModal(null);
  };

  return (
    <div className="space-y-6">
      {/* Finalized Bills & Refusal Triggers */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Finalized Monthly Bills & Penalty Refusals
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isFacilityRole
                ? "Review finalized bills for your facility and refuse/dispute any unfair deductions within the dispute window."
                : "Track finalized contractor bills, open refusals, and post-dispute adjusted payouts."}
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {bills.length} {bills.length === 1 ? "bill" : "bills"}
          </span>
        </div>

        {bills.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No finalized monthly bills found yet.
            {isAdmin &&
              " Click 'Finalize Snapshot' above to lock a billing period for contractor review and disputes."}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {bills.map((bill) => {
              const isExpanded = expandedBillId === String(bill.id);
              const badgeClass =
                STATUS_BADGES[bill.status] || STATUS_BADGES.FINALIZED;
              const canRefuse = isFacilityRole || isAdmin;

              return (
                <div key={bill.id} className="p-4">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedBillId(isExpanded ? null : String(bill.id))
                        }
                        className="mt-0.5 p-1 rounded hover:bg-slate-100 text-slate-500"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-slate-900">
                            {bill.facility_company_name}
                          </span>
                          <span className="text-xs text-slate-500">
                            ({bill.period_start} to {bill.period_end})
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badgeClass}`}
                          >
                            {bill.status}
                          </span>
                          {bill.is_shadow_mode && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              Shadow ₹100
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 mt-1">
                          <span>
                            Billed: <strong>{formatRs(bill.total_billed)}</strong>
                          </span>
                          <span>
                            System Net:{" "}
                            <strong>{formatRs(bill.net_payable)}</strong>
                          </span>
                          {bill.total_waived_amount > 0 && (
                            <span className="text-emerald-700">
                              Waived:{" "}
                              <strong>
                                +{formatRs(bill.total_waived_amount)}
                              </strong>
                            </span>
                          )}
                          <span className="text-indigo-700">
                            Adjusted Payable:{" "}
                            <strong>
                              {formatRs(bill.adjusted_net_payable)}
                            </strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {canRefuse && (
                        <button
                          type="button"
                          onClick={() => openRefuseModal(bill, null)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs font-medium hover:bg-amber-100"
                        >
                          <ShieldAlert className="h-3.5 w-3.5" />
                          Refuse Bill
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pl-8 overflow-x-auto">
                      <table className="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
                        <thead className="bg-slate-50 text-slate-600">
                          <tr>
                            <th className="text-left px-3 py-2 font-medium">
                              Washroom
                            </th>
                            <th className="text-right px-3 py-2 font-medium">
                              Billed
                            </th>
                            <th className="text-right px-3 py-2 font-medium">
                              Days / Freq
                            </th>
                            <th className="text-right px-3 py-2 font-medium">
                              Avg Score
                            </th>
                            <th className="text-right px-3 py-2 font-medium">
                              Deducted
                            </th>
                            <th className="text-right px-3 py-2 font-medium">
                              Adjusted Payable
                            </th>
                            <th className="text-center px-3 py-2 font-medium">
                              Dispute
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {(bill.line_items || []).map((li) => (
                            <tr key={li.id} className="hover:bg-slate-50">
                              <td className="px-3 py-2 font-medium text-slate-800">
                                {li.location_name}
                              </td>
                              <td className="px-3 py-2 text-right">
                                {formatRs(li.allocated_budget)}
                              </td>
                              <td className="px-3 py-2 text-right">
                                {li.days_cleaned}/{li.required_days} (
                                {Math.round(li.frequency_pct)}%)
                              </td>
                              <td className="px-3 py-2 text-right">
                                {li.avg_score !== null &&
                                li.avg_score !== undefined
                                  ? Number(li.avg_score).toFixed(1)
                                  : "—"}
                              </td>
                              <td className="px-3 py-2 text-right text-rose-600 font-medium">
                                {li.deducted_amount > 0
                                  ? `-${formatRs(li.deducted_amount)}`
                                  : "₹0.00"}
                              </td>
                              <td className="px-3 py-2 text-right font-semibold text-slate-900">
                                {formatRs(li.adjusted_payable_amount)}
                                {li.waived_amount > 0 && (
                                  <span className="block text-[10px] text-emerald-600">
                                    (+{formatRs(li.waived_amount)} waived)
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-2 text-center">
                                {li.dispute_status &&
                                li.dispute_status !== "WITHDRAWN" ? (
                                  <span
                                    className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                      STATUS_BADGES[li.dispute_status] ||
                                      STATUS_BADGES.OPEN
                                    }`}
                                  >
                                    {li.dispute_status}
                                  </span>
                                ) : li.deducted_amount > 0 && canRefuse ? (
                                  <button
                                    type="button"
                                    onClick={() => openRefuseModal(bill, li)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-amber-300 bg-amber-50 text-amber-800 text-[11px] font-medium hover:bg-amber-100"
                                  >
                                    Refuse
                                  </button>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Disputes Queue */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Dispute & Refusal Queue
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {disputes.length} {disputes.length === 1 ? "dispute" : "disputes"}
          </span>
        </div>

        {disputes.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No facility penalty disputes have been raised yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {disputes.map((d) => {
              const isOpen = d.status === "OPEN" || d.status === "UNDER_REVIEW";
              const badge = STATUS_BADGES[d.status] || STATUS_BADGES.OPEN;

              return (
                <div
                  key={d.id}
                  className="p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {d.location_name
                          ? `${d.location_name} (Washroom)`
                          : "Full Monthly Bill"}
                      </span>
                      <span className="text-xs text-slate-500">
                        • {d.facility_company_name || "Contractor"} •{" "}
                        {d.bill_period_start} to {d.bill_period_end}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badge}`}
                      >
                        {d.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600">
                      <span className="font-medium text-slate-800">
                        {REASON_LABELS[d.reason_category] || d.reason_category}:
                      </span>{" "}
                      {d.description}
                    </div>

                    {d.requested_exclusion_dates?.length > 0 && (
                      <div className="text-xs text-indigo-700">
                        Requested Exclusion Dates:{" "}
                        {d.requested_exclusion_dates.join(", ")}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-0.5">
                      <span>
                        Disputed:{" "}
                        <strong className="text-rose-600">
                          {formatRs(d.disputed_amount)}
                        </strong>
                      </span>
                      {d.waived_amount > 0 && (
                        <span>
                          Waived:{" "}
                          <strong className="text-emerald-700">
                            {formatRs(d.waived_amount)}
                          </strong>
                        </span>
                      )}
                      {d.reviewer_notes && (
                        <span>Reviewer Note: &ldquo;{d.reviewer_notes}&rdquo;</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isOpen && isAdmin && (
                      <>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => openResolveModal(d, "APPROVED_FULL")}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Review / Waive
                        </button>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => openResolveModal(d, "REJECTED")}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-300 bg-rose-50 text-rose-700 text-xs font-medium hover:bg-rose-100 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </>
                    )}

                    {isOpen && (isFacilityRole || isAdmin) && (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() =>
                          onWithdrawDispute({ disputeId: d.id, companyId })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 disabled:opacity-50"
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Raise Refusal / Dispute */}
      {refuseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Refuse / Dispute{" "}
                {refuseModal.lineItem
                  ? `Deduction — ${refuseModal.lineItem.location_name}`
                  : "Monthly Bill"}
              </h3>
              <button
                type="button"
                onClick={() => setRefuseModal(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleRefuseSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Reason Category
                </label>
                <select
                  value={reasonCategory}
                  onChange={(e) => setReasonCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {Object.entries(REASON_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              {reasonCategory === "UNLOGGED_EXCLUSION" &&
                refuseModal.lineItem && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Affected Dates (comma-separated YYYY-MM-DD, optional)
                    </label>
                    <input
                      type="text"
                      value={exclusionDatesText}
                      onChange={(e) => setExclusionDatesText(e.target.value)}
                      placeholder="2026-12-03, 2026-12-04"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Explanation / Proof Details
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain why this penalty/deduction is being refused..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRefuseModal(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-medium hover:bg-amber-700 disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting..." : "Submit Refusal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Admin Resolve Dispute */}
      {resolveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Resolve Facility Dispute
              </h3>
              <button
                type="button"
                onClick={() => setResolveModal(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleResolveSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Decision
                </label>
                <select
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="APPROVED_FULL">
                    Approve Full Waiver ({formatRs(resolveModal.disputed_amount)})
                  </option>
                  <option value="APPROVED_PARTIAL">
                    Approve Partial Credit (Custom ₹)
                  </option>
                  <option value="REJECTED">
                    Reject Refusal (Deduction Stands)
                  </option>
                </select>
              </div>

              {resolution === "APPROVED_PARTIAL" && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Waived Amount (max {formatRs(resolveModal.disputed_amount)})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max={resolveModal.disputed_amount}
                    required
                    value={waivedAmount}
                    onChange={(e) => setWaivedAmount(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Reviewer Notes
                </label>
                <textarea
                  rows={3}
                  value={reviewerNotes}
                  onChange={(e) => setReviewerNotes(e.target.value)}
                  placeholder="Optional remarks for the facility contractor..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResolveModal(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : "Confirm Resolution"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
