"use client";

import { useState, useEffect, useMemo } from "react";
import { useCompanyId } from "@/providers/CompanyProvider";
import { useSelector } from "react-redux";
import { ShieldCheck } from "lucide-react";
// TanStack Query Hooks
import { useDropdownRoles } from "@/features/dropdownList/dropdownlist.query";
import { useCompany } from "@/features/companies/queries/companies.queries";
import { useFacilityCompanies } from "@/features/facilityCompany/facilityCompany.queries";

export default function UserForm({
  initialData,
  onSubmit,
  isEditing = false,
  canSubmit = true,
  locations = [],           // ✅ Now receiving locations from parent
  isLoadingLocations = false // ✅ Now receiving loading state from parent
}) {
  const { companyId } = useCompanyId();

  // --- TANSTACK QUERIES ---
  const { isLoading: isLoadingCompany } = useCompany(companyId);
  const { data: rolesResponse, isLoading: isLoadingRoles } = useDropdownRoles();
  const { data: facilityResponse, isLoading: isLoadingFacilities } =
    useFacilityCompanies(companyId);

  const facilityCompanies = useMemo(
    () => facilityResponse?.data || [],
    [facilityResponse],
  );

  // --- DERIVED STATE ---
  const isLoadingData = isLoadingCompany || isLoadingRoles || isLoadingLocations;
  const currentUser = useSelector((state) => state.auth.user);

  const allRoles = useMemo(() => {
    if (!rolesResponse) return [];

    // 1. Safely extract the array (handles both direct arrays and { data: [...] } objects)
    const extractedArray = Array.isArray(rolesResponse)
      ? rolesResponse
      : (rolesResponse.data || []);

    // 2. Final safety check before filtering
    const safeArray = Array.isArray(extractedArray) ? extractedArray : [];

    // 3. Filter out the Superadmin (id: 1)
    return safeArray.filter((role) => role.id !== 1);
  }, [rolesResponse]);

  // --- FORM STATE ---
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role_id: "",
    company_id: companyId,
    facility_company_id: "",
    location_ids: [],
  });

  // Determine if selected role is an Admin role (has full organization access)
  const selectedRole = useMemo(() => {
    return allRoles.find((r) => r.id.toString() === formData.role_id?.toString());
  }, [allRoles, formData.role_id]);

  const isAdminRole = useMemo(() => {
    if (!formData.role_id) return false;
    const roleIdNum = Number(formData.role_id);
    if (roleIdNum === 1 || roleIdNum === 2) return true;
    const roleName = selectedRole?.name?.trim().toLowerCase() || "";
    return roleName === "admin" || roleName === "company admin" || roleName === "super admin";
  }, [formData.role_id, selectedRole]);

  const isFacilityRole = useMemo(() => {
    if (!formData.role_id) return false;
    const roleIdNum = Number(formData.role_id);
    if (roleIdNum === 7 || roleIdNum === 8) return true;
    const roleName = selectedRole?.name?.trim().toLowerCase() || "";
    return roleName.includes("facility");
  }, [formData.role_id, selectedRole]);

  const [canAssignLocation, setCanAssignLocation] = useState(false);

  // --- EFFECTS ---

  // 1. Initialize Form Data
  useEffect(() => {
    if (initialData) {
      // Safely extract active assigned location IDs as string array
      const existingLocIds = (initialData.location_assignments || [])
        .filter((a) => a.is_active !== false && (a.is_active || a.status === "assigned"))
        .map((a) => {
          const rawId = a.location_id || a.locations?.id || a.location?.id || a.id;
          return rawId ? rawId.toString() : null;
        })
        .filter(Boolean);

      setFormData({
        name: initialData.name || "",
        email: initialData.email || "",
        password: "",
        phone: initialData.phone || "",
        role_id: initialData.role_id ? initialData.role_id.toString() : "",
        company_id: companyId || initialData.company_id,
        facility_company_id: initialData.facility_company_id
          ? initialData.facility_company_id.toString()
          : "",
        location_ids: existingLocIds,
      });
    }
  }, [initialData, companyId]);

  // 2. Handle Location Assignment Visibility
  useEffect(() => {
    // Anyone authorized to manage users can assign locations to staff across all roles
    setCanAssignLocation(true);
  }, []);

  // --- EVENT HANDLERS ---
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "phone") {
      const numericValue = value.replace(/\D/g, "");
      setFormData((prev) => ({ ...prev, [name]: numericValue }));
    } else if (name === "role_id") {
      const roleIdNum = Number(value);
      const roleObj = allRoles.find((r) => r.id.toString() === value?.toString());
      const roleName = roleObj?.name?.trim().toLowerCase() || "";
      const isAdmin =
        roleIdNum === 1 ||
        roleIdNum === 2 ||
        roleName === "admin" ||
        roleName === "company admin" ||
        roleName === "super admin";
      const isFacility =
        roleIdNum === 7 ||
        roleIdNum === 8 ||
        roleName.includes("facility");
      setFormData((prev) => ({
        ...prev,
        role_id: value,
        facility_company_id: isFacility ? prev.facility_company_id : "",
        location_ids: isAdmin ? [] : prev.location_ids,
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const allLocationIds = locations.map((loc) => loc.id.toString());
  const selectedLocationIds = (formData.location_ids || []).map(String);
  const isAllLocationsSelected =
    allLocationIds.length > 0 &&
    allLocationIds.every((id) => selectedLocationIds.includes(id));

  const handleSelectAllLocations = (e) => {
    const { checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      location_ids: checked ? allLocationIds : [],
    }));
  };

  const handleLocationChange = (e) => {
    const { value, checked } = e.target;
    const strVal = value.toString();
    setFormData((prev) => {
      const currentList = (prev.location_ids || []).map(String);
      const updated = checked
        ? Array.from(new Set([...currentList, strVal]))
        : currentList.filter((id) => id !== strVal);
      return {
        ...prev,
        location_ids: updated,
      };
    });
  };

  const isFormValid = () => {
    const hasName = formData.name.trim().length > 0;
    const hasPhone = formData.phone.trim().length === 10;
    const hasRole = formData.role_id !== "";
    const hasPassword = isEditing || formData.password.trim().length >= 6;
    return hasName && hasPhone && hasRole && hasPassword;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // 🆕 Never send empty string on email: convert empty or whitespace to null
    const cleanedEmail =
      formData.email && typeof formData.email === "string" && formData.email.trim().length > 0
        ? formData.email.trim()
        : null;

    const cleanedPassword =
      formData.password && typeof formData.password === "string" && formData.password.trim().length > 0
        ? formData.password.trim()
        : undefined;

    const dataToSend = {
      ...formData,
      email: cleanedEmail,
      company_id: companyId || formData.company_id,
      role_id: formData.role_id ? parseInt(formData.role_id, 10) : null,
      facility_company_id:
        isFacilityRole && formData.facility_company_id
          ? formData.facility_company_id
          : null,
      location_ids: isAdminRole ? [] : (formData.location_ids || []).map(String),
    };

    if (isEditing && !cleanedPassword) {
      delete dataToSend.password;
    }

    onSubmit(dataToSend);
  };

  const inputClass = "w-full px-4 py-2.5 text-sm rounded-lg outline-none transition-all";
  const labelClass = "block text-xs font-semibold mb-2 uppercase tracking-wide";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* User Information Section */}
      <div className="space-y-3.5">
        <div className="flex items-center gap-2 mb-1">
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            style={{ color: "var(--user-form-accent)" }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          <h2
            className="text-base font-bold"
            style={{ color: "var(--user-form-text)" }}
          >
            User Information
          </h2>
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--user-form-label)" }}>
            Full Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className={inputClass}
            style={{
              background: "var(--user-form-input-bg)",
              border: "1px solid var(--user-form-input-border)",
              color: "var(--user-form-text)",
            }}
            placeholder="Legal Name"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass} style={{ color: "var(--user-form-label)" }}>
              Email (Optional)
            </label>
            <input
              type="email"
              name="email"
              value={formData.email || ""}
              onChange={handleChange}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              className={inputClass}
              style={{
                background: "var(--user-form-input-bg)",
                border: "1px solid var(--user-form-input-border)",
                color: "var(--user-form-text)",
              }}
              placeholder="staff@saaf.ai"
            />
          </div>

          <div>
            <label className={labelClass} style={{ color: "var(--user-form-label)" }}>
              Phone *
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={inputClass}
              required
              maxLength={10}
              pattern="[0-9]{10}"
              style={{
                background: "var(--user-form-input-bg)",
                border: "1px solid var(--user-form-input-border)",
                color: "var(--user-form-text)",
              }}
              placeholder="Mobile Number"
            />
          </div>
        </div>
      </div>

      {/* Access & Security Section */}
      <div className="space-y-5 pt-4">
        <div className="flex items-center gap-2 mb-4">
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            style={{ color: "var(--user-form-accent)" }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <h2
            className="text-base font-bold"
            style={{ color: "var(--user-form-text)" }}
          >
            Access &amp; Security
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass} style={{ color: "var(--user-form-label)" }}>
              <span className="flex items-center gap-1">
                <svg
                  className="w-3 h-3"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  style={{ color: "var(--user-form-label)" }}
                >
                  <path
                    fillRule="evenodd"
                    d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                    clipRule="evenodd"
                  />
                </svg>
                Password {!isEditing && "*"}
              </span>
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required={!isEditing}
              className={inputClass}
              placeholder="••••••"
              minLength={!isEditing ? 6 : undefined}
              style={{
                background: "var(--user-form-input-bg)",
                border: "1px solid var(--user-form-input-border)",
                color: "var(--user-form-text)",
              }}
            />
          </div>

          <div>
            <label className={labelClass} style={{ color: "var(--user-form-label)" }}>
              <span className="flex items-center gap-1">
                <svg
                  className="w-3 h-3"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  style={{ color: "var(--user-form-label)" }}
                >
                  <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
                </svg>
                Access Level *
              </span>
            </label>
            <select
              name="role_id"
              value={formData.role_id}
              onChange={handleChange}
              required
              disabled={isLoadingData}
              className={inputClass}
              style={{
                background: "var(--user-form-input-bg)",
                border: "1px solid var(--user-form-input-border)",
                color: "var(--user-form-text)",
              }}
            >
              <option value="">
                {isLoadingData ? "Loading roles..." : "Select role"}
              </option>
              {allRoles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>

          {isFacilityRole && (
            <div className="sm:col-span-2">
              <label className={labelClass} style={{ color: "var(--user-form-label)" }}>
                Assign Facility Company
              </label>
              <select
                name="facility_company_id"
                value={formData.facility_company_id}
                onChange={handleChange}
                disabled={isLoadingFacilities}
                className={inputClass}
                style={{
                  background: "var(--user-form-input-bg)",
                  border: "1px solid var(--user-form-input-border)",
                  color: "var(--user-form-text)",
                }}
              >
                <option value="">
                  {isLoadingFacilities
                    ? "Loading facility companies..."
                    : "Select facility company"}
                </option>
                {facilityCompanies.map((fc) => (
                  <option key={fc.id} value={String(fc.id)}>
                    {fc.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Location Assignment */}
      {canAssignLocation && (
        <div className="pt-4 transition-all duration-200">
          <div className="flex items-center justify-between gap-2">
            <label className={labelClass} style={{ color: "var(--user-form-label)" }}>
              Assign Locations (Optional)
            </label>
            {!isAdminRole && locations.length > 0 && (
              <span className="text-xs font-medium" style={{ color: "var(--user-form-subtext)" }}>
                {selectedLocationIds.filter((id) => allLocationIds.includes(id)).length} / {allLocationIds.length} selected
              </span>
            )}
          </div>

          {isAdminRole ? (
            /* Informational banner when role is Admin: unrestricted access */
            <div
              className="mt-2 p-4 rounded-xl border flex items-start gap-3.5 transition-all animate-in fade-in duration-200"
              style={{
                background: "color-mix(in srgb, var(--user-form-accent, #3b82f6) 8%, var(--user-form-muted-bg))",
                borderColor: "color-mix(in srgb, var(--user-form-accent, #3b82f6) 30%, transparent)",
              }}
            >
              <div
                className="p-2 rounded-lg shrink-0 mt-0.5"
                style={{
                  background: "color-mix(in srgb, var(--user-form-accent, #3b82f6) 18%, transparent)",
                  color: "var(--user-form-accent, #3b82f6)",
                }}
              >
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4
                  className="text-xs font-bold uppercase tracking-wide flex items-center gap-1.5"
                  style={{ color: "var(--user-form-text)" }}
                >
                  Full Organization Access
                </h4>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: "var(--user-form-subtext)" }}
                >
                  Users with the <strong className="font-semibold text-blue-600 dark:text-blue-400">Admin</strong> role have complete, unrestricted access to all locations, washrooms, and operation nodes across the entire organization. Location-specific assignment is not required.
                </p>
              </div>
            </div>
          ) : (
            <div
              className="mt-2 p-4 rounded-lg max-h-48 overflow-y-auto space-y-2.5"
              style={{
                background: "var(--user-form-muted-bg)",
                border: "1px solid var(--user-form-border)",
              }}
            >
              {isLoadingLocations ? (
                <p className="text-sm" style={{ color: "var(--user-form-subtext)" }}>
                  Loading locations...
                </p>
              ) : locations.length > 0 ? (
                <>
                  <label
                    className="flex items-center gap-3 cursor-pointer p-2 rounded font-semibold border-b pb-2.5"
                    style={{
                      color: "var(--user-form-text)",
                      borderColor: "var(--user-form-border)",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isAllLocationsSelected}
                      onChange={handleSelectAllLocations}
                      className="h-4 w-4 rounded cursor-pointer"
                      style={{ accentColor: "var(--user-form-success)" }}
                    />
                    <span className="text-sm font-semibold">
                      Assign All ({locations.length} Washrooms)
                    </span>
                  </label>
                  {locations.map((loc) => (
                  <label
                    key={loc.id}
                    className="flex items-center gap-3 cursor-pointer p-2 rounded transition-colors"
                    style={{ color: "var(--user-form-text)" }}
                  >
                    <input
                      type="checkbox"
                      name="location_ids"
                      value={loc.id.toString()}
                      checked={(formData.location_ids || []).map(String).includes(loc.id.toString())}
                      onChange={handleLocationChange}
                      className="h-4 w-4 rounded cursor-pointer"
                      style={{ accentColor: "var(--user-form-success)" }}
                    />
                    <span className="text-sm font-medium">{loc.name}</span>
                  </label>
                ))}
                </>
              ) : (
                <p className="text-sm" style={{ color: "var(--user-form-subtext)" }}>
                  No locations available.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-6 border-t border-[var(--user-form-border)]">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="cursor-pointer px-6 py-2.5 text-sm font-semibold rounded-lg"
          style={{ background: "var(--user-form-cancel-bg)", color: "var(--user-form-cancel-text)" }}
        >
          CANCEL
        </button>
        <button
          type="submit"
          disabled={isLoadingData || !isFormValid() || !canSubmit}
          className="cursor-pointer px-6 py-2.5 text-sm font-semibold rounded-lg disabled:opacity-50"
          style={{ background: "var(--user-form-submit-bg)", color: "var(--user-form-submit-text)" }}
        >
          {isEditing ? "SAVE CHANGES" : "CREATE USER"}
        </button>
      </div>
    </form>
  );
}