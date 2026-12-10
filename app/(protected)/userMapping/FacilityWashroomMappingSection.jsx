"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Building2,
  MapPin,
  Search,
  Check,
  X,
  CheckSquare,
  Square,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { LocationsApi } from "@/features/locations/locations.api";
import {
  useFacilityCompanies,
  useAssignFacilityWashrooms,
} from "@/features/facilityCompany/facilityCompany.queries";

export default function FacilityWashroomMappingSection({
  companyId,
  canEdit = false,
}) {
  const [selectedFacilityId, setSelectedFacilityId] = useState("");
  const [draftByFacility, setDraftByFacility] = useState({});
  const [washroomSearch, setWashroomSearch] = useState("");
  const [filterMode, setFilterMode] = useState("all"); // all | unassigned | assigned_current

  const {
    data: facilityResponse,
    isLoading: isLoadingFacilities,
  } = useFacilityCompanies(companyId);

  const facilityCompanies = useMemo(
    () => facilityResponse?.data || [],
    [facilityResponse],
  );

  const {
    data: locationsPayload,
    isLoading: isLoadingLocations,
  } = useQuery({
    queryKey: ["locations", "facility-mapping", companyId],
    queryFn: async () => {
      const res = await LocationsApi.getAllLocations(
        companyId,
        false,
        null,
        null,
        1000,
      );
      if (!res.success) {
        throw new Error(res.error || "Failed to fetch washrooms");
      }
      return res.data?.data || res.data || [];
    },
    enabled: !!companyId && companyId !== "null",
    staleTime: 2 * 60 * 1000,
  });

  const allLocations = useMemo(
    () => (Array.isArray(locationsPayload) ? locationsPayload : []),
    [locationsPayload],
  );

  const assignMutation = useAssignFacilityWashrooms();

  const effectiveFacilityId = useMemo(() => {
    if (
      selectedFacilityId &&
      facilityCompanies.some((fc) => String(fc.id) === String(selectedFacilityId))
    ) {
      return String(selectedFacilityId);
    }
    return facilityCompanies.length > 0 ? String(facilityCompanies[0].id) : "";
  }, [facilityCompanies, selectedFacilityId]);

  const selectedFacility = useMemo(
    () =>
      facilityCompanies.find(
        (fc) => String(fc.id) === effectiveFacilityId,
      ) || null,
    [facilityCompanies, effectiveFacilityId],
  );

  const serverAssignedIds = useMemo(() => {
    if (!effectiveFacilityId) return [];
    return allLocations
      .filter(
        (loc) =>
          loc.facility_company_id &&
          String(loc.facility_company_id) === effectiveFacilityId,
      )
      .map((loc) => String(loc.id));
  }, [effectiveFacilityId, allLocations]);

  const selectedLocationIds =
    draftByFacility[effectiveFacilityId] ?? serverAssignedIds;

  const facilityNameById = useMemo(() => {
    const map = new Map();
    facilityCompanies.forEach((fc) => {
      map.set(String(fc.id), fc.name);
    });
    return map;
  }, [facilityCompanies]);

  const filteredLocations = useMemo(() => {
    const q = washroomSearch.trim().toLowerCase();
    return allLocations.filter((loc) => {
      const assignedFcId = loc.facility_company_id
        ? String(loc.facility_company_id)
        : null;

      if (filterMode === "unassigned" && assignedFcId !== null) return false;
      if (
        filterMode === "assigned_current" &&
        assignedFcId !== effectiveFacilityId
      ) {
        return false;
      }

      if (!q) return true;
      const name = String(loc.name || "").toLowerCase();
      const city = String(loc.city || "").toLowerCase();
      const zone = String(loc.location_types?.name || "").toLowerCase();
      return name.includes(q) || city.includes(q) || zone.includes(q);
    });
  }, [allLocations, washroomSearch, filterMode, effectiveFacilityId]);

  const handleToggleLocation = (locId) => {
    if (!effectiveFacilityId) return;
    const idStr = String(locId);
    setDraftByFacility((prev) => {
      const current = prev[effectiveFacilityId] ?? serverAssignedIds;
      const next = current.includes(idStr)
        ? current.filter((id) => id !== idStr)
        : [...current, idStr];
      return { ...prev, [effectiveFacilityId]: next };
    });
  };

  const handleSelectAllVisible = () => {
    if (!effectiveFacilityId) return;
    const visibleIds = filteredLocations.map((l) => String(l.id));
    const allSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedLocationIds.includes(id));

    setDraftByFacility((prev) => {
      const current = prev[effectiveFacilityId] ?? serverAssignedIds;
      const next = allSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])];
      return { ...prev, [effectiveFacilityId]: next };
    });
  };

  const handleSaveMapping = async () => {
    if (!canEdit) return toast.error("Permission denied");
    if (!effectiveFacilityId) {
      return toast.error("Please select a facility company first");
    }

    try {
      await assignMutation.mutateAsync({
        id: effectiveFacilityId,
        location_ids: selectedLocationIds,
        mode: "replace",
      });
      setDraftByFacility((prev) => {
        const next = { ...prev };
        delete next[effectiveFacilityId];
        return next;
      });
      toast.success(
        `Updated washrooms for ${selectedFacility?.name || "Facility Company"}`,
      );
    } catch (error) {
      toast.error(error.message || "Failed to update facility washrooms");
    }
  };

  const handleQuickUnassign = async (facilityId, locationId, locationName) => {
    if (!canEdit) return toast.error("Permission denied");
    try {
      await assignMutation.mutateAsync({
        id: facilityId,
        location_ids: [locationId],
        mode: "remove",
      });
      toast.success(`Unassigned ${locationName}`);
    } catch (error) {
      toast.error(error.message || "Failed to unassign washroom");
    }
  };

  const isLoading = isLoadingFacilities || isLoadingLocations;

  return (
    <section
      aria-label="Facility Company Washroom Mapping"
      className="max-w-[1400px] mx-auto mt-10 pt-8 space-y-6"
      style={{ borderTop: "2px dashed var(--assignment-border)" }}
    >
      {/* --- SECTION HEADER --- */}
      <div
        className="rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3"
        style={{
          background: "var(--assignment-surface)",
          border: "1px solid var(--assignment-border)",
          boxShadow: "var(--assignment-shadow)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: "var(--assignment-accent-bg)",
              border: "1px solid var(--assignment-accent-border)",
            }}
          >
            <Building2
              className="w-5 h-5"
              style={{ color: "var(--assignment-accent-text)" }}
            />
          </div>

          <div>
            <h2
              className="text-lg font-black uppercase tracking-wide"
              style={{ color: "var(--assignment-title)" }}
            >
              Facility Company Washroom Mapping
            </h2>
            <p
              className="text-[10px] font-bold uppercase tracking-widest"
              style={{ color: "var(--assignment-subtitle)" }}
            >
              Separate Registry — Assign Washrooms to Facility Companies
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span
            className="px-3 py-1.5 rounded-lg"
            style={{
              background: "var(--assignment-chip-bg)",
              border: "1px solid var(--assignment-chip-border)",
              color: "var(--assignment-title)",
            }}
          >
            {facilityCompanies.length} Facility Companies
          </span>
          <span
            className="px-3 py-1.5 rounded-lg"
            style={{
              background: "var(--assignment-chip-bg)",
              border: "1px solid var(--assignment-chip-border)",
              color: "var(--assignment-title)",
            }}
          >
            {allLocations.filter((l) => l.facility_company_id).length} /{" "}
            {allLocations.length} Washrooms Mapped
          </span>
        </div>
      </div>

      {isLoading ? (
        <div
          className="rounded-2xl p-10 flex items-center justify-center gap-3"
          style={{
            background: "var(--assignment-surface)",
            border: "1px solid var(--assignment-border)",
          }}
        >
          <Loader2
            className="w-5 h-5 animate-spin"
            style={{ color: "var(--assignment-accent-text)" }}
          />
          <span
            className="text-sm font-bold"
            style={{ color: "var(--assignment-subtitle)" }}
          >
            Loading facility companies and washrooms...
          </span>
        </div>
      ) : facilityCompanies.length === 0 ? (
        <div
          className="rounded-2xl p-10 text-center"
          style={{
            background: "var(--assignment-surface)",
            border: "1px solid var(--assignment-border)",
          }}
        >
          <Building2
            className="w-8 h-8 mx-auto mb-2 opacity-50"
            style={{ color: "var(--assignment-subtitle)" }}
          />
          <p
            className="text-sm font-bold"
            style={{ color: "var(--assignment-title)" }}
          >
            No active facility companies found for this organization.
          </p>
          <p
            className="text-xs mt-1"
            style={{ color: "var(--assignment-subtitle)" }}
          >
            Create a facility company first to assign washrooms to it.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* --- LEFT PANEL: ASSIGN WASHROOMS TO SELECTED FACILITY COMPANY --- */}
          <div
            className="lg:col-span-7 rounded-2xl overflow-hidden flex flex-col"
            style={{
              background: "var(--assignment-surface)",
              border: "1px solid var(--assignment-border)",
              boxShadow: "var(--assignment-shadow)",
            }}
          >
            <div
              className="p-5 space-y-4"
              style={{
                borderBottom: "1px solid var(--assignment-divider)",
              }}
            >
              {/* Facility Company Select */}
              <div className="space-y-1.5">
                <label
                  className="text-[11px] font-bold uppercase tracking-wider block"
                  style={{ color: "var(--assignment-subtitle)" }}
                >
                  Select Facility Company
                </label>
                <select
                  value={effectiveFacilityId}
                  onChange={(e) => setSelectedFacilityId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold outline-none"
                  style={{
                    background: "var(--assignment-input-bg)",
                    border: "1px solid var(--assignment-input-border)",
                    color: "var(--assignment-input-text)",
                  }}
                >
                  {facilityCompanies.map((fc) => (
                    <option key={fc.id} value={String(fc.id)}>
                      {fc.name} ({fc.locations?.length ?? fc.active_locations ?? 0}{" "}
                      washrooms)
                    </option>
                  ))}
                </select>
              </div>

              {/* Search & Filter Row */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                    style={{ color: "var(--assignment-subtitle)" }}
                  />
                  <input
                    type="text"
                    placeholder="Search washrooms by name, city, or zone..."
                    value={washroomSearch}
                    onChange={(e) => setWashroomSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm font-medium outline-none"
                    style={{
                      background: "var(--assignment-input-bg)",
                      border: "1px solid var(--assignment-input-border)",
                      color: "var(--assignment-input-text)",
                    }}
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  {[
                    { key: "all", label: "All" },
                    { key: "unassigned", label: "Unassigned" },
                    { key: "assigned_current", label: "Selected" },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setFilterMode(tab.key)}
                      className="px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      style={{
                        background:
                          filterMode === tab.key
                            ? "var(--assignment-primary-bg)"
                            : "var(--assignment-chip-bg)",
                        color:
                          filterMode === tab.key
                            ? "var(--assignment-primary-text)"
                            : "var(--assignment-subtitle)",
                        border: "1px solid var(--assignment-border)",
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSelectAllVisible}
                  className="text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:underline"
                  style={{ color: "var(--assignment-accent-text)" }}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Toggle All Visible ({filteredLocations.length})
                </button>

                <div className="flex items-center gap-3">
                  <span
                    className="text-xs font-bold"
                    style={{ color: "var(--assignment-subtitle)" }}
                  >
                    {selectedLocationIds.length} washroom(s) selected
                  </span>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={handleSaveMapping}
                      disabled={assignMutation.isPending || !effectiveFacilityId}
                      className="px-3.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                      style={{
                        background: "var(--assignment-primary-bg)",
                        color: "var(--assignment-primary-text)",
                        boxShadow: "var(--assignment-primary-shadow)",
                      }}
                    >
                      {assignMutation.isPending ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Save Mapping</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Washrooms Checklist */}
            <div className="p-4 max-h-[380px] overflow-y-auto space-y-2">
              {filteredLocations.length === 0 ? (
                <p
                  className="text-center text-sm py-8 font-medium"
                  style={{ color: "var(--assignment-subtitle)" }}
                >
                  No washrooms match the current filter.
                </p>
              ) : (
                filteredLocations.map((loc) => {
                  const idStr = String(loc.id);
                  const isChecked = selectedLocationIds.includes(idStr);
                  const currentFcId = loc.facility_company_id
                    ? String(loc.facility_company_id)
                    : null;
                  const assignedToOther =
                    currentFcId && currentFcId !== effectiveFacilityId;
                  const otherFcName = assignedToOther
                    ? facilityNameById.get(currentFcId) || "Another Company"
                    : null;

                  return (
                    <label
                      key={loc.id}
                      onClick={() => canEdit && handleToggleLocation(loc.id)}
                      className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-all ${
                        canEdit ? "cursor-pointer" : "opacity-75"
                      }`}
                      style={{
                        background: isChecked
                          ? "var(--assignment-accent-bg)"
                          : "var(--assignment-card-bg)",
                        borderColor: isChecked
                          ? "var(--assignment-accent-border)"
                          : "var(--assignment-border)",
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {isChecked ? (
                          <CheckSquare
                            className="w-4 h-4 flex-shrink-0"
                            style={{ color: "var(--assignment-accent-text)" }}
                          />
                        ) : (
                          <Square
                            className="w-4 h-4 flex-shrink-0"
                            style={{ color: "var(--assignment-subtitle)" }}
                          />
                        )}
                        <div className="min-w-0">
                          <div
                            className="text-sm font-bold truncate"
                            style={{ color: "var(--assignment-title)" }}
                          >
                            {loc.name}
                          </div>
                          <div
                            className="text-[11px] font-medium truncate"
                            style={{ color: "var(--assignment-subtitle)" }}
                          >
                            {[loc.location_types?.name, loc.city]
                              .filter(Boolean)
                              .join(" • ") || "Washroom"}
                          </div>
                        </div>
                      </div>

                      {assignedToOther && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-amber-100 text-amber-800 flex-shrink-0">
                          Assigned: {otherFcName}
                        </span>
                      )}
                    </label>
                  );
                })
              )}
            </div>

            {/* Save Footer */}
            {canEdit && (
              <div
                className="p-4 flex items-center justify-end gap-3"
                style={{
                  borderTop: "1px solid var(--assignment-divider)",
                  background: "var(--assignment-card-bg)",
                }}
              >
                <button
                  type="button"
                  onClick={handleSaveMapping}
                  disabled={assignMutation.isPending || !effectiveFacilityId}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  style={{
                    background: "var(--assignment-primary-bg)",
                    color: "var(--assignment-primary-text)",
                    boxShadow: "var(--assignment-primary-shadow)",
                  }}
                >
                  {assignMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save Washroom Mapping</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* --- RIGHT PANEL: FACILITY COMPANIES & MAPPED WASHROOMS SUMMARY --- */}
          <div
            className="lg:col-span-5 rounded-2xl overflow-hidden flex flex-col"
            style={{
              background: "var(--assignment-surface)",
              border: "1px solid var(--assignment-border)",
              boxShadow: "var(--assignment-shadow)",
            }}
          >
            <div
              className="p-5"
              style={{
                borderBottom: "1px solid var(--assignment-divider)",
              }}
            >
              <h3
                className="text-sm font-black uppercase tracking-wide"
                style={{ color: "var(--assignment-title)" }}
              >
                Mapped Washrooms by Facility Company
              </h3>
              <p
                className="text-[11px] font-medium mt-0.5"
                style={{ color: "var(--assignment-subtitle)" }}
              >
                Click any company to edit or remove individual washrooms.
              </p>
            </div>

            <div className="p-4 max-h-[500px] overflow-y-auto space-y-3">
              {facilityCompanies.map((fc) => {
                const fcIdStr = String(fc.id);
                const isActive = fcIdStr === effectiveFacilityId;
                const mappedWashrooms = allLocations.filter(
                  (l) =>
                    l.facility_company_id &&
                    String(l.facility_company_id) === fcIdStr,
                );

                return (
                  <div
                    key={fc.id}
                    className="p-4 rounded-xl border transition-all"
                    style={{
                      background: isActive
                        ? "var(--assignment-accent-bg)"
                        : "var(--assignment-card-bg)",
                      borderColor: isActive
                        ? "var(--assignment-accent-border)"
                        : "var(--assignment-border)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedFacilityId(fcIdStr)}
                        className="text-left font-bold text-sm hover:underline cursor-pointer"
                        style={{ color: "var(--assignment-title)" }}
                      >
                        {fc.name}
                      </button>

                      <span
                        className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                        style={{
                          background: "var(--assignment-chip-bg)",
                          border: "1px solid var(--assignment-chip-border)",
                          color: "var(--assignment-accent-text)",
                        }}
                      >
                        {mappedWashrooms.length} washroom(s)
                      </span>
                    </div>

                    {mappedWashrooms.length === 0 ? (
                      <p
                        className="text-xs italic"
                        style={{ color: "var(--assignment-subtitle)" }}
                      >
                        No washrooms assigned yet.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {mappedWashrooms.map((w) => (
                          <span
                            key={w.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold"
                            style={{
                              background: "var(--assignment-surface)",
                              border: "1px solid var(--assignment-border)",
                              color: "var(--assignment-title)",
                            }}
                          >
                            <MapPin className="w-3 h-3 opacity-70" />
                            <span>{w.name}</span>
                            {canEdit && (
                              <button
                                type="button"
                                title={`Unassign ${w.name}`}
                                onClick={() =>
                                  handleQuickUnassign(fc.id, w.id, w.name)
                                }
                                disabled={assignMutation.isPending}
                                className="hover:text-red-600 cursor-pointer disabled:opacity-40"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
