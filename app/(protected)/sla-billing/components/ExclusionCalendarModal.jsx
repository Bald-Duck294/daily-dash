"use client";

import React, { useState } from "react";
import { X, CalendarOff, Trash2, Plus } from "lucide-react";

const REASONS = [
  { value: "CLOSED", label: "Department / Gate Closure" },
  { value: "WATER_OUTAGE", label: "Water Outage" },
  { value: "MAINTENANCE", label: "Structural Maintenance" },
];

export default function ExclusionCalendarModal({
  isOpen,
  onClose,
  companyId,
  lineItems = [],
  exclusions = [],
  onCreateExclusion,
  onDeleteExclusion,
  isSaving,
}) {
  const [locationId, setLocationId] = useState("");
  const [exclusionDate, setExclusionDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [reason, setReason] = useState("CLOSED");
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!locationId || !exclusionDate) return;
    onCreateExclusion({
      company_id: companyId,
      location_id: locationId,
      exclusion_date: exclusionDate,
      reason,
      notes: notes || null,
    });
    setNotes("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <CalendarOff className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              Exclusion Calendar (Pause / Fair-Play Days)
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Washroom
              </label>
              <select
                required
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">Select washroom...</option>
                {lineItems.map((item) => (
                  <option key={item.location_id} value={item.location_id}>
                    {item.location_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Exclusion Date
              </label>
              <input
                type="date"
                required
                value={exclusionDate}
                onChange={(e) => setExclusionDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Reason
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Borewell pump repair"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              />
            </div>

            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-medium hover:bg-amber-700 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                {isSaving ? "Adding..." : "Add Exclusion Day"}
              </button>
            </div>
          </form>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-2">
              Logged Exclusion Days ({exclusions.length})
            </h3>
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {exclusions.length === 0 ? (
                <p className="p-4 text-xs text-slate-500 text-center">
                  No exclusion days logged for this period.
                </p>
              ) : (
                exclusions.map((ex) => (
                  <div
                    key={ex.id}
                    className="flex items-center justify-between px-3 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">
                        {ex.location_name || `Location #${ex.location_id}`}
                      </span>
                      <span className="mx-2 text-slate-300">|</span>
                      <span className="text-slate-600">{ex.exclusion_date}</span>
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
                        {ex.reason}
                      </span>
                    </div>
                    <button
                      onClick={() => onDeleteExclusion(ex.id)}
                      className="p-1 text-slate-400 hover:text-rose-600"
                      title="Remove exclusion"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
