"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import toast, { Toaster } from "react-hot-toast";
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  Search,
  ChevronDown,
  Check,
  X,
  Building2,
  ShieldAlert,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  MapPin,
  Phone,
  Mail,
  Shield,
  UserCog,
  HardHat,
  Briefcase,
} from "lucide-react";

import { useRequirePermission } from "@/shared/hooks/useRequirePermission";
import { usePermissions } from "@/shared/hooks/usePermission";
import { MODULES } from "@/shared/constants/permissions";
import { UsersApi } from "@/features/users/users.api";
import {
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
  useUsersCount,
} from "@/features/users/users.queries";
import { useCompaniesDropdown } from "@/features/dropdownList/dropdownlist.query";

const ROLE_OPTIONS = [
  { key: "all", roleId: null, label: "All Roles", badge: "bg-slate-100 text-slate-700 border border-slate-200" },
  { key: "superadmin", roleId: 1, label: "Super Admin", badge: "bg-purple-100 text-purple-800 border border-purple-200" },
  { key: "admin", roleId: 2, label: "Admin", badge: "bg-emerald-100 text-emerald-800 border border-emerald-200" },
  { key: "supervisor", roleId: 3, label: "Supervisor", badge: "bg-amber-100 text-amber-800 border border-amber-200" },
  { key: "cleaner", roleId: 5, label: "Cleaner", badge: "bg-sky-100 text-sky-800 border border-sky-200" },
  { key: "zonal_admin", roleId: 6, label: "Zonal Admin", badge: "bg-indigo-100 text-indigo-800 border border-indigo-200" },
  { key: "facility_supervisor", roleId: 7, label: "Facility Supervisor", badge: "bg-teal-100 text-teal-800 border border-teal-200" },
  { key: "facility_admin", roleId: 8, label: "Facility Admin", badge: "bg-rose-100 text-rose-800 border border-rose-200" },
];

const ROLE_BY_KEY = Object.fromEntries(ROLE_OPTIONS.map((r) => [r.key, r]));
const ROLE_BY_ID = Object.fromEntries(
  ROLE_OPTIONS.filter((r) => r.roleId !== null).map((r) => [r.roleId, r])
);

const resolveUserRoleInfo = (u) => {
  const numericId = Number(u?.role_id ?? u?.role?.id);
  if (numericId && ROLE_BY_ID[numericId]) {
    return ROLE_BY_ID[numericId];
  }
  const rawName = (u?.role?.name || u?.role_name || "")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  if (rawName === "super_admin" || rawName === "superadmin") return ROLE_BY_KEY.superadmin;
  if (ROLE_BY_KEY[rawName]) return ROLE_BY_KEY[rawName];
  return {
    key: "unknown",
    roleId: numericId || 2,
    label: u?.role?.name || (numericId ? `Role ${numericId}` : "Unknown"),
    badge: "bg-slate-100 text-slate-700 border border-slate-200",
  };
};

const resolveUserRoleId = (u) => {
  return resolveUserRoleInfo(u).roleId || 2;
};

const getUserAssignments = (u) => {
  if (!u) return [];
  if (Array.isArray(u.assignments) && u.assignments.length > 0) {
    return u.assignments;
  }
  if (
    Array.isArray(u.cleaner_assignments_as_cleaner) &&
    u.cleaner_assignments_as_cleaner.length > 0
  ) {
    return u.cleaner_assignments_as_cleaner.map((a, idx) => ({
      id: a.id || idx,
      location_id: a.location_id,
      name: a.locations?.name || a.name || "Assigned Location",
      status: a.status || "assigned",
    }));
  }
  return [];
};

function SearchableDropdown({
  items = [],
  value,
  onChange,
  placeholder = "Select...",
  allLabel = "All",
  searchPlaceholder = "Search...",
  icon: Icon,
  getLabel,
  getSubLabel,
  onSearchTextChange,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const selectedItem = useMemo(
    () => items.find((item) => String(item.id) === String(value)),
    [items, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const lbl = (getLabel(item) || "").toLowerCase();
      const sub = (getSubLabel?.(item) || "").toLowerCase();
      return lbl.includes(q) || sub.includes(q) || String(item.id).includes(q);
    });
  }, [items, query, getLabel, getSubLabel]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-3 py-2.5 text-sm text-left hover:border-indigo-400 transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0">
          {Icon && <Icon className="w-4 h-4 text-slate-400 shrink-0" />}
          <span
            className={`truncate ${
              selectedItem
                ? "text-slate-900 dark:text-white font-semibold"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {selectedItem ? getLabel(selectedItem) : allLabel || placeholder}
          </span>
        </span>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] shadow-xl overflow-hidden">
          <div className="p-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#020617]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  onSearchTextChange?.(e.target.value);
                }}
                placeholder={searchPlaceholder}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] pl-8 pr-3 py-1.5 text-xs outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto py-1">
            {allLabel && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                  setQuery("");
                  onSearchTextChange?.("");
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer ${
                  !value
                    ? "bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <span>{allLabel}</span>
                {!value && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
              </button>
            )}

            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-400">
                No matches found
              </div>
            ) : (
              filtered.map((item) => {
                const isSelected = String(item.id) === String(value);
                const sub = getSubLabel?.(item);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChange(String(item.id), item);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs text-left hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer ${
                      isSelected
                        ? "bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold"
                        : "text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <span className="truncate">
                      {getLabel(item)}
                      {sub ? (
                        <span className="text-slate-400 font-normal ml-1.5">
                          ({sub})
                        </span>
                      ) : null}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CentralUsersContent() {
  useRequirePermission(MODULES.USERS);

  const router = useRouter();
  const searchParams = useSearchParams();
  const { canAdd, canUpdate, canDelete } = usePermissions();

  const roleParam = (searchParams.get("role") || "").toLowerCase();
  const roleIdParam = searchParams.get("roleId");
  const companyParam = searchParams.get("companyId") || "";

  const resolvedRoleKey = useMemo(() => {
    if (roleParam && ROLE_BY_KEY[roleParam]) return roleParam;
    if (roleIdParam && ROLE_BY_ID[Number(roleIdParam)]) {
      return ROLE_BY_ID[Number(roleIdParam)].key;
    }
    return "all";
  }, [roleParam, roleIdParam]);

  const [selectedRoleKey, setSelectedRoleKey] = useState(resolvedRoleKey);
  const [selectedCompanyId, setSelectedCompanyId] = useState(companyParam);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [userSearchText, setUserSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteMode, setDeleteMode] = useState("soft");
  const [assignmentsTarget, setAssignmentsTarget] = useState(null);
  const [assignmentSearch, setAssignmentSearch] = useState("");

  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role_id: 2,
    company_id: "",
  });

  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role_id: 2,
    company_id: "",
  });

  useEffect(() => {
    setSelectedRoleKey(resolvedRoleKey);
  }, [resolvedRoleKey]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(userSearchText.trim()), 300);
    return () => clearTimeout(t);
  }, [userSearchText]);

  const activeRoleObj = ROLE_BY_KEY[selectedRoleKey] || ROLE_OPTIONS[0];
  const activeRoleId = activeRoleObj.roleId;

  const { data: companiesRaw } = useCompaniesDropdown();
  const companies = useMemo(() => {
    if (Array.isArray(companiesRaw)) return companiesRaw;
    if (Array.isArray(companiesRaw?.data)) return companiesRaw.data;
    return [];
  }, [companiesRaw]);

  // Role KPI Counts (all organizations initially, or scoped to selectedCompanyId)
  const scopedCompany = selectedCompanyId || null;
  const { data: allCountData, isLoading: allCountLoading } = useUsersCount(null, scopedCompany);
  const { data: saCountData, isLoading: saCountLoading } = useUsersCount(1, scopedCompany);
  const { data: adminCountData, isLoading: adminCountLoading } = useUsersCount(2, scopedCompany);
  const { data: supCountData, isLoading: supCountLoading } = useUsersCount(3, scopedCompany);
  const { data: cleanerCountData, isLoading: cleanerCountLoading } = useUsersCount(5, scopedCompany);
  const { data: zonalCountData, isLoading: zonalCountLoading } = useUsersCount(6, scopedCompany);
  const { data: facSupCountData, isLoading: facSupCountLoading } = useUsersCount(7, scopedCompany);
  const { data: facAdminCountData, isLoading: facAdminCountLoading } = useUsersCount(8, scopedCompany);

  const roleKpiCards = [
    { key: "all", label: "All Users", count: allCountData?.totalCount ?? 0, loading: allCountLoading, icon: Users, accent: "border-t-slate-500", iconBg: "bg-slate-100 text-slate-700" },
    { key: "superadmin", label: "Super Admin", count: saCountData?.totalCount ?? 0, loading: saCountLoading, icon: Shield, accent: "border-t-purple-500", iconBg: "bg-purple-100 text-purple-700" },
    { key: "admin", label: "Admin", count: adminCountData?.totalCount ?? 0, loading: adminCountLoading, icon: UserCog, accent: "border-t-emerald-500", iconBg: "bg-emerald-100 text-emerald-700" },
    { key: "supervisor", label: "Supervisor", count: supCountData?.totalCount ?? 0, loading: supCountLoading, icon: UserCheck, accent: "border-t-amber-500", iconBg: "bg-amber-100 text-amber-700" },
    { key: "cleaner", label: "Cleaner", count: cleanerCountData?.totalCount ?? 0, loading: cleanerCountLoading, icon: HardHat, accent: "border-t-sky-500", iconBg: "bg-sky-100 text-sky-700" },
    { key: "zonal_admin", label: "Zonal Admin", count: zonalCountData?.totalCount ?? 0, loading: zonalCountLoading, icon: MapPin, accent: "border-t-indigo-500", iconBg: "bg-indigo-100 text-indigo-700" },
    { key: "facility_supervisor", label: "Facility Sup.", count: facSupCountData?.totalCount ?? 0, loading: facSupCountLoading, icon: Briefcase, accent: "border-t-teal-500", iconBg: "bg-teal-100 text-teal-700" },
    { key: "facility_admin", label: "Facility Admin", count: facAdminCountData?.totalCount ?? 0, loading: facAdminCountLoading, icon: Building2, accent: "border-t-rose-500", iconBg: "bg-rose-100 text-rose-700" },
  ];

  // Fetch filtered table users
  const {
    data: usersRes,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: [
      "central-users",
      {
        roleId: activeRoleId,
        companyId: selectedCompanyId || null,
        page,
        limit,
        search: debouncedSearch,
      },
    ],
    queryFn: async () => {
      const res = await UsersApi.getUsersByRole(
        activeRoleId,
        selectedCompanyId || null,
        page,
        limit,
        debouncedSearch
      );
      if (!res.success) throw new Error(res.error);
      return res;
    },
  });

  // Fetch user dropdown list (up to 200 users matching current company/role)
  const { data: userDropdownRes } = useQuery({
    queryKey: [
      "central-users-dropdown",
      { roleId: activeRoleId, companyId: selectedCompanyId || null },
    ],
    queryFn: async () => {
      const res = await UsersApi.getUsersByRole(
        activeRoleId,
        selectedCompanyId || null,
        1,
        200,
        ""
      );
      if (!res.success) throw new Error(res.error);
      return res.data || [];
    },
  });

  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const deleteMutation = useDeleteUser();

  const rawUsers = useMemo(() => usersRes?.data || [], [usersRes]);
  const meta = usersRes?.pagination || { totalPages: 1, currentPage: 1, totalCount: rawUsers.length };

  const visibleUsers = useMemo(() => {
    if (!selectedUserId) return rawUsers;
    return rawUsers.filter((u) => String(u.id) === String(selectedUserId));
  }, [rawUsers, selectedUserId]);

  const handleRoleChange = (nextKey) => {
    setSelectedRoleKey(nextKey);
    setSelectedUserId("");
    setPage(1);
    const params = new URLSearchParams();
    if (nextKey && nextKey !== "all") params.set("role", nextKey);
    if (selectedCompanyId) params.set("companyId", selectedCompanyId);
    const qs = params.toString();
    router.replace(`/roles${qs ? `?${qs}` : ""}`);
  };

  const handleCompanyChange = (nextCompanyId) => {
    setSelectedCompanyId(nextCompanyId);
    setSelectedUserId("");
    setPage(1);
    const params = new URLSearchParams();
    if (selectedRoleKey && selectedRoleKey !== "all") params.set("role", selectedRoleKey);
    if (nextCompanyId) params.set("companyId", nextCompanyId);
    const qs = params.toString();
    router.replace(`/roles${qs ? `?${qs}` : ""}`);
  };

  const handleResetFilters = () => {
    setSelectedRoleKey("all");
    setSelectedCompanyId("");
    setSelectedUserId("");
    setUserSearchText("");
    setPage(1);
    router.replace("/roles");
  };

  const openAddModal = () => {
    setAddForm({
      name: "",
      email: "",
      phone: "",
      password: "",
      role_id: activeRoleId || 2,
      company_id: selectedCompanyId || "",
    });
    setIsAddOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!addForm.name.trim() || !addForm.password.trim()) {
      toast.error("Name and password are required");
      return;
    }
    try {
      await createMutation.mutateAsync({
        data: {
          name: addForm.name.trim(),
          email: addForm.email.trim() || undefined,
          phone: addForm.phone.trim() || undefined,
          password: addForm.password,
          role_id: Number(addForm.role_id),
        },
        companyId: addForm.company_id || null,
      });
      toast.success("User created successfully");
      setIsAddOpen(false);
    } catch (err) {
      toast.error(err?.message || "Failed to create user");
    }
  };

  const openEditModal = (u) => {
    setEditTarget(u);
    setEditForm({
      name: u.name || "",
      email: u.email || "",
      phone: u.phone || "",
      password: "",
      role_id: resolveUserRoleId(u),
      company_id: u.company_id ? String(u.company_id) : "",
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editTarget || !editForm.name.trim()) {
      toast.error("Name is required");
      return;
    }
    try {
      const payload = {
        name: editForm.name.trim(),
        email: editForm.email.trim() || null,
        phone: editForm.phone.trim() || null,
        role_id: Number(editForm.role_id),
        company_id: editForm.company_id ? Number(editForm.company_id) : null,
      };
      if (editForm.password.trim()) {
        payload.password = editForm.password;
      }
      await updateMutation.mutateAsync({
        id: editTarget.id,
        data: payload,
      });
      toast.success("User updated successfully");
      setEditTarget(null);
    } catch (err) {
      toast.error(err?.message || "Failed to update user");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync({ id: deleteTarget.id, mode: deleteMode });
      toast.success(
        deleteMode === "soft"
          ? `${deleteTarget.name} soft-deleted (history preserved)`
          : `${deleteTarget.name} and associated activity permanently deleted`
      );
      setDeleteTarget(null);
      if (visibleUsers.length === 1 && page > 1) {
        setPage((p) => p - 1);
      }
    } catch (err) {
      toast.error(err?.message || "Failed to delete user");
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F4F9] dark:bg-[#020617] p-4 sm:p-6">
      <Toaster position="top-right" />

      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E7F0] dark:border-[#1E293B] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#EEF2FF] text-[#5B4BD6] dark:bg-[#5B4BD6]/20 dark:text-[#A29BFE] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Users &amp; Roles Directory
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Centralized management for Super Admins, Admins, Supervisors, Cleaners, and all roles
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {canAdd(MODULES.USERS) && (
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#5B4BD6] hover:bg-[#4F46E5] text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add User
              </button>
            )}
          </div>
        </div>

        {/* Role KPI Cards (Click to Filter) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {roleKpiCards.map((card) => {
            const active = selectedRoleKey === card.key;
            const CardIcon = card.icon;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => handleRoleChange(card.key)}
                className={`text-left rounded-2xl border border-t-4 ${card.accent} bg-white dark:bg-[#0F172A] p-3.5 transition-all cursor-pointer shadow-xs ${
                  active
                    ? "border-[#5B4BD6] ring-2 ring-[#5B4BD6]/25 -translate-y-0.5 shadow-sm"
                    : "border-[#E2E7F0] dark:border-[#1E293B] hover:border-[#5B4BD6]/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                    {card.label}
                  </span>
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${card.iconBg}`}>
                    <CardIcon className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {card.loading ? (
                    <span className="inline-block h-7 w-10 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                  ) : (
                    card.count
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E7F0] dark:border-[#1E293B] p-4 shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            {/* Company Dropdown with Search Bar */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Organization / Company
              </label>
              <SearchableDropdown
                items={companies}
                value={selectedCompanyId}
                onChange={(val) => handleCompanyChange(val)}
                allLabel="All Organizations"
                searchPlaceholder="Search company name..."
                icon={Building2}
                getLabel={(c) => c.name}
                getSubLabel={(c) => `#${c.id}`}
              />
            </div>

            {/* User Name Dropdown with Search Bar */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                User Name
              </label>
              <SearchableDropdown
                items={userDropdownRes || []}
                value={selectedUserId}
                onChange={(val) => {
                  setSelectedUserId(val);
                  if (!val) setUserSearchText("");
                }}
                onSearchTextChange={(txt) => {
                  setUserSearchText(txt);
                  if (!txt) setSelectedUserId("");
                  setPage(1);
                }}
                allLabel="All Users"
                searchPlaceholder="Search user by name, email, phone..."
                icon={UserCheck}
                getLabel={(u) => u.name}
                getSubLabel={(u) => u.email || u.phone || ROLE_BY_ID[u.role_id]?.label || ""}
              />
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Role Selection
              </label>
              <select
                value={selectedRoleKey}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-3 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 outline-none focus:border-[#5B4BD6]"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Reset & Count */}
            <div className="flex items-center justify-between md:justify-end gap-2">
              <span className="text-xs text-slate-500 font-medium">
                {meta.totalCount ?? visibleUsers.length} total
              </span>
              {(selectedRoleKey !== "all" ||
                selectedCompanyId ||
                selectedUserId ||
                userSearchText) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Users List: Responsive Cards (Mobile) + Table (Desktop) */}
        <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E7F0] dark:border-[#1E293B] shadow-xs overflow-hidden">
          {isFetching && !isLoading && (
            <div className="h-1 bg-indigo-100 overflow-hidden">
              <div className="h-full bg-[#5B4BD6] animate-pulse w-full" />
            </div>
          )}

          {/* Mobile Card View */}
          <div className="md:hidden p-3 space-y-3">
            {isLoading ? (
              <div className="py-10 text-center text-sm text-slate-400">
                Loading users...
              </div>
            ) : visibleUsers.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No users match the selected filters.
              </div>
            ) : (
              visibleUsers.map((u, idx) => {
                const roleInfo = resolveUserRoleInfo(u);
                const companyName =
                  u.companies?.name ||
                  u.company?.name ||
                  companies.find((c) => String(c.id) === String(u.company_id))?.name ||
                  (u.company_id ? `Org #${u.company_id}` : "Global / Unassigned");
                const userAssignments = getUserAssignments(u);
                const firstLoc = userAssignments[0];

                return (
                  <div
                    key={u.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#020617] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono text-slate-400">
                            #{(page - 1) * limit + idx + 1}
                          </span>
                          <h3 className="font-bold text-slate-900 dark:text-white truncate">
                            {u.name}
                          </h3>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${roleInfo.badge}`}
                          >
                            {roleInfo.label}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {canUpdate(MODULES.USERS) && (
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            title="Edit User"
                            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-slate-600 dark:text-slate-300"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete(MODULES.USERS) && (
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteMode("soft");
                              setDeleteTarget(u);
                            }}
                            title="Delete User"
                            className="p-2 rounded-lg border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#0F172A] text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5 text-xs text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{companyName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono">{u.phone || "No phone"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{u.email || "No email"}</span>
                      </div>
                      <div className="flex items-center gap-2 pt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        {userAssignments.length === 0 ? (
                          <span className="text-slate-400">No location assigned</span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-md bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200/70 dark:border-orange-800/50 text-[11px] font-semibold">
                              {firstLoc.name}
                            </span>
                            {userAssignments.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setAssignmentSearch("");
                                  setAssignmentsTarget(u);
                                }}
                                className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[11px] font-bold cursor-pointer"
                              >
                                +{userAssignments.length - 1} more
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-[#020617] border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">User</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-left">Organization</th>
                  <th className="px-4 py-3 text-left">Locations</th>
                  <th className="px-4 py-3 text-left">Phone</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-400">
                      Loading users...
                    </td>
                  </tr>
                ) : visibleUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-400">
                      No users match the selected filters.
                    </td>
                  </tr>
                ) : (
                  visibleUsers.map((u, idx) => {
                    const roleInfo = resolveUserRoleInfo(u);
                    const companyName =
                      u.companies?.name ||
                      u.company?.name ||
                      companies.find((c) => String(c.id) === String(u.company_id))?.name ||
                      (u.company_id ? `Org #${u.company_id}` : "Global / Unassigned");
                    const userAssignments = getUserAssignments(u);
                    const firstLoc = userAssignments[0];

                    return (
                      <tr
                        key={u.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-4 py-3 text-xs text-slate-400 font-mono">
                          {(page - 1) * limit + idx + 1}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {u.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {u.email || "No email"}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${roleInfo.badge}`}
                          >
                            {roleInfo.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                          {companyName}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {userAssignments.length === 0 ? (
                            <span className="text-slate-400">—</span>
                          ) : (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                onClick={() => {
                                  if (userAssignments.length > 1) {
                                    setAssignmentSearch("");
                                    setAssignmentsTarget(u);
                                  }
                                }}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200/70 dark:border-orange-800/50 text-[11px] font-semibold ${
                                  userAssignments.length > 1 ? "cursor-pointer hover:bg-orange-100" : ""
                                }`}
                              >
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span className="max-w-[140px] truncate">{firstLoc.name}</span>
                              </span>
                              {userAssignments.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAssignmentSearch("");
                                    setAssignmentsTarget(u);
                                  }}
                                  title={`View all ${userAssignments.length} assignments`}
                                  className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[11px] font-bold hover:bg-indigo-100 cursor-pointer"
                                >
                                  +{userAssignments.length - 1} more
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 font-mono">
                          {u.phone || "—"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {canUpdate(MODULES.USERS) && (
                              <button
                                type="button"
                                onClick={() => openEditModal(u)}
                                title="Edit User"
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {canDelete(MODULES.USERS) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setDeleteMode("soft");
                                  setDeleteTarget(u);
                                }}
                                title="Delete User"
                                className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-500">
                <span>Rows:</span>
                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-2 py-1"
                >
                  {[10, 15, 25, 50].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <span>
                  Page {page} of {meta.totalPages}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ADD USER MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateSubmit}
            autoComplete="off"
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Add New User
              </h3>
              <button type="button" onClick={() => setIsAddOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Role *
              </label>
              <select
                value={addForm.role_id}
                onChange={(e) => setAddForm({ ...addForm, role_id: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3 py-2 text-sm"
              >
                {ROLE_OPTIONS.filter((r) => r.roleId !== null).map((r) => (
                  <option key={r.roleId} value={r.roleId}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Organization {Number(addForm.role_id) === 1 ? "(Optional for Super Admin)" : "*"}
              </label>
              <SearchableDropdown
                items={companies}
                value={addForm.company_id}
                onChange={(val) => setAddForm({ ...addForm, company_id: val })}
                allLabel={Number(addForm.role_id) === 1 ? "Global (No Company)" : "-- Select Organization --"}
                searchPlaceholder="Search organization..."
                icon={Building2}
                getLabel={(c) => c.name}
                getSubLabel={(c) => `#${c.id}`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                name="add-user-fullname"
                autoComplete="off"
                value={addForm.name}
                onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="add-user-contact-email"
                  autoComplete="off"
                  value={addForm.email}
                  onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  name="add-user-contact-phone"
                  autoComplete="off"
                  value={addForm.phone}
                  onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                name="add-user-secret"
                autoComplete="new-password"
                readOnly
                onFocus={(e) => e.target.removeAttribute("readonly")}
                value={addForm.password}
                onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="px-5 py-2 rounded-full bg-[#5B4BD6] text-white text-xs font-bold hover:bg-[#4F46E5] disabled:opacity-50 cursor-pointer"
              >
                {createMutation.isPending ? "Creating..." : "Create User"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4">
          <form
            onSubmit={handleEditSubmit}
            autoComplete="off"
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Edit User ({editTarget.name})
              </h3>
              <button type="button" onClick={() => setEditTarget(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Role *
              </label>
              <select
                value={editForm.role_id}
                onChange={(e) => setEditForm({ ...editForm, role_id: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3 py-2 text-sm"
              >
                {ROLE_OPTIONS.filter((r) => r.roleId !== null).map((r) => (
                  <option key={r.roleId} value={r.roleId}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Organization
              </label>
              <SearchableDropdown
                items={companies}
                value={editForm.company_id}
                onChange={(val) => setEditForm({ ...editForm, company_id: val })}
                allLabel="Global / Unassigned"
                searchPlaceholder="Search organization..."
                icon={Building2}
                getLabel={(c) => c.name}
                getSubLabel={(c) => `#${c.id}`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                name="edit-user-fullname"
                autoComplete="off"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="edit-user-contact-email"
                  autoComplete="off"
                  readOnly
                  onFocus={(e) => e.target.removeAttribute("readonly")}
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  name="edit-user-contact-phone"
                  autoComplete="off"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                New Password (Optional)
              </label>
              <input
                type="password"
                name="edit-user-new-secret"
                autoComplete="new-password"
                readOnly
                onFocus={(e) => e.target.removeAttribute("readonly")}
                placeholder="Leave blank to keep current password"
                value={editForm.password}
                onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="px-5 py-2 rounded-full bg-[#5B4BD6] text-white text-xs font-bold hover:bg-[#4F46E5] disabled:opacity-50 cursor-pointer"
              >
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* LOCATION ASSIGNMENTS MODAL */}
      {assignmentsTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm"
          onClick={() => setAssignmentsTarget(null)}
        >
          <div
            className="bg-white dark:bg-[#0F172A] rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2 bg-slate-50/70 dark:bg-[#020617]">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center border border-orange-200 dark:border-orange-800/50 text-orange-600 dark:text-orange-400 shrink-0">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                      Location Assignments
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 whitespace-nowrap shrink-0">
                      {getUserAssignments(assignmentsTarget).length} Locations
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 truncate">
                    {assignmentsTarget.name} • {resolveUserRoleInfo(assignmentsTarget).label}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAssignmentsTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {getUserAssignments(assignmentsTarget).length > 3 && (
              <div className="p-3 border-b border-slate-100 dark:border-slate-800">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search assigned locations..."
                    value={assignmentSearch}
                    onChange={(e) => setAssignmentSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#020617] text-xs outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            )}

            <div className="p-3 sm:p-4 overflow-y-auto space-y-2 flex-1">
              {getUserAssignments(assignmentsTarget)
                .filter((a) =>
                  (a.name || "").toLowerCase().includes(assignmentSearch.trim().toLowerCase())
                )
                .map((a, i) => (
                  <div
                    key={a.id || i}
                    className="p-2.5 sm:p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#020617] flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-orange-600 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100 break-words line-clamp-2">
                        {a.name}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 whitespace-nowrap shrink-0">
                      {a.status || "Assigned"}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* DELETE USER MODAL (SOFT / HARD DELETE) */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0F172A] border border-rose-200 dark:border-rose-900/60 p-4 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Delete User
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  User: <strong className="text-slate-800 dark:text-slate-200">{deleteTarget.name}</strong>
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <label
                onClick={() => setDeleteMode("soft")}
                className={`block rounded-xl border p-3 cursor-pointer transition-all ${
                  deleteMode === "soft"
                    ? "border-amber-500 bg-amber-50/70 dark:bg-amber-950/30"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                  <input
                    type="radio"
                    name="delete-mode"
                    checked={deleteMode === "soft"}
                    onChange={() => setDeleteMode("soft")}
                  />
                  Soft Delete (Preserve History)
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 ml-5">
                  Deactivates the user and removes active assignments, while keeping all past cleaning reviews, attendance, and logs intact.
                </p>
              </label>

              <label
                onClick={() => setDeleteMode("hard")}
                className={`block rounded-xl border p-3 cursor-pointer transition-all ${
                  deleteMode === "hard"
                    ? "border-rose-500 bg-rose-50/80 dark:bg-rose-950/30"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-300">
                  <input
                    type="radio"
                    name="delete-mode"
                    checked={deleteMode === "hard"}
                    onChange={() => setDeleteMode("hard")}
                  />
                  Hard Delete (Permanent)
                </div>
                <p className="text-[11px] text-rose-700 dark:text-rose-200 mt-1 ml-5">
                  <strong>Warning:</strong> Permanently deletes this user account and <strong>all of their user activity</strong> (reviews, assignments, attendance, and logs) will be lost and cannot be recovered.
                </p>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={handleConfirmDelete}
                className={`px-5 py-2 rounded-full text-white text-xs font-bold disabled:opacity-50 cursor-pointer ${
                  deleteMode === "soft"
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {deleteMutation.isPending
                  ? "Deleting..."
                  : deleteMode === "soft"
                    ? "Confirm Soft Delete"
                    : "Yes, Hard Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CentralRolesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F1F4F9] dark:bg-[#020617] flex items-center justify-center text-sm text-slate-500">
          Loading users directory...
        </div>
      }
    >
      <CentralUsersContent />
    </Suspense>
  );
}
