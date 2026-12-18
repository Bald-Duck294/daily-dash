"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  Shield,
  Building2,
  Send,
  CalendarCheck,
  Cpu,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Users,
  Globe,
  Smartphone,
  Save,
  SlidersHorizontal,
  X,
} from "lucide-react";
import axiosInstance from "@/shared/api/axios.instance";
import { useCompanyId } from "@/providers/CompanyProvider";
import { useCompanies } from "@/features/companies/queries/companies.queries";
import {
  useCompanyNotificationPreferences,
  useUpdateCompanyNotificationPreferences,
} from "@/features/notification/notificationCenter.queries";

const ROLE_OPTIONS = [
  { key: "cleaner", label: "Cleaner" },
  { key: "supervisor", label: "Supervisor" },
  { key: "admin", label: "Admin" },
  { key: "facility_admin", label: "Facility Admin" },
  { key: "super_admin", label: "Super Admin" },
];

const WEB_URL_PRESETS = [
  { label: "Cleaner Activity List", value: "/cleaners" },
  { label: "Cleaner Activity Detail", value: "/cleaners/{reviewId}" },
  { label: "SLA Logs", value: "/sla-logs" },
  { label: "Cleaning Tasks", value: "/cleaning-tasks?companyId={companyId}" },
  { label: "SLA Penalty", value: "/sla-penalty?companyId={companyId}" },
  { label: "SLA Billing & Disputes", value: "/sla-billing?companyId={companyId}" },
  { label: "Client Dashboard", value: "/clientDashboard/{companyId}" },
  { label: "Notifications History", value: "/notifications" },
];

function ToggleSwitch({ checked, onChange, disabled = false, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 disabled:opacity-40 ${
        checked ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-600"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function NotificationRuleCard({ cat, isSaving, onToggleEnabled, onSaveRule }) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState("routing");
  const [targetRoles, setTargetRoles] = useState(cat.target_roles || ["admin"]);
  const [titleTemplate, setTitleTemplate] = useState(cat.title_template || cat.defaultTitleTemplate || "");
  const [bodyTemplate, setBodyTemplate] = useState(cat.body_template || cat.defaultBodyTemplate || "");
  const [webUrl, setWebUrl] = useState(cat.web_redirect_url || "");
  const [appScreen, setAppScreen] = useState(cat.app_redirect_screen || "");
  const [roleAppRedirects, setRoleAppRedirects] = useState(
    cat.role_app_redirects || cat.defaultRoleAppRedirects || {},
  );
  const [dirty, setDirty] = useState(false);

  const overrideCount = targetRoles.filter((r) =>
    Boolean(String(roleAppRedirects?.[r] || "").trim()),
  ).length;

  const handleResetDefaults = () => {
    setTargetRoles(cat.defaultTargetRoles || ["admin"]);
    setTitleTemplate(cat.defaultTitleTemplate || cat.label || "");
    setBodyTemplate(cat.defaultBodyTemplate || cat.description || "");
    setWebUrl(cat.defaultWebRedirectUrl || "/clientDashboard/{companyId}");
    setAppScreen(cat.defaultAppRedirectScreen || "/notifications");
    setRoleAppRedirects(cat.defaultRoleAppRedirects || {});
    setDirty(true);
  };

  const toggleRole = (roleKey) => {
    setTargetRoles((prev) => {
      const next = prev.includes(roleKey)
        ? prev.filter((r) => r !== roleKey)
        : [...prev, roleKey];
      return next;
    });
    setDirty(true);
  };

  const handleSave = () => {
    if (targetRoles.length === 0) {
      toast.error("Select at least one target role");
      return;
    }
    const cleanedRoleRedirects = {};
    for (const rKey of targetRoles) {
      const val = String(roleAppRedirects?.[rKey] || "").trim();
      if (val) cleanedRoleRedirects[rKey] = val;
    }
    onSaveRule(cat.key, {
      enabled: Boolean(cat.company_enabled),
      target_roles: targetRoles,
      title_template: titleTemplate.trim() || cat.defaultTitleTemplate || cat.label,
      body_template: bodyTemplate.trim() || cat.defaultBodyTemplate || cat.description,
      web_redirect_url: webUrl.trim() || "/clientDashboard/{companyId}",
      app_redirect_screen: appScreen.trim() || "/notifications",
      role_app_redirects: cleanedRoleRedirects,
    });
    setDirty(false);
    setExpanded(false);
  };

  return (
    <div className="bg-white dark:bg-slate-800/60">
      <div className="p-4 flex items-center justify-between gap-4">
        <div
          onClick={() => setExpanded(true)}
          className="min-w-0 flex-1 cursor-pointer"
        >
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {cat.label}
            </p>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
              {targetRoles.length} role{targetRoles.length === 1 ? "" : "s"}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {cat.description}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-500" />
            <span>Configure</span>
          </button>
          <ToggleSwitch
            label={cat.label}
            checked={Boolean(cat.company_enabled)}
            disabled={isSaving}
            onChange={(val) => onToggleEnabled(cat.key, val)}
          />
        </div>
      </div>

      {expanded && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExpanded(false);
          }}
        >
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {cat.label}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {cat.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="px-5 pt-3 bg-slate-50/70 dark:bg-slate-950/40 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-2 pb-3">
              {[
                { id: "routing", label: "Audience & Routing" },
                { id: "message", label: "Message (Title & Body)" },
                {
                  id: "overrides",
                  label:
                    overrideCount > 0
                      ? `Role Overrides (${overrideCount})`
                      : "Role Overrides",
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">

          {/* Tab 1: Audience & Routing */}
          {activeTab === "routing" && (
            <div className="space-y-3.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-2">
                  <Users className="h-3.5 w-3.5 text-indigo-500" />
                  Target User Roles
                </p>
                <div className="flex flex-wrap gap-2">
                  {ROLE_OPTIONS.map((role) => {
                    const active = targetRoles.includes(role.key);
                    return (
                      <button
                        key={role.key}
                        type="button"
                        onClick={() => toggleRole(role.key)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                        }`}
                      >
                        {role.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
                    <Globe className="h-3.5 w-3.5 text-sky-600" />
                    Web Dashboard Redirect URL
                  </label>
                  <div className="flex gap-1.5 mb-1.5">
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) {
                          setWebUrl(e.target.value);
                          setDirty(true);
                        }
                      }}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-300"
                    >
                      <option value="">Choose preset page...</option>
                      {WEB_URL_PRESETS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label} ({p.value})
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={webUrl}
                    onChange={(e) => {
                      setWebUrl(e.target.value);
                      setDirty(true);
                    }}
                    placeholder="/cleaners/{reviewId}"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
                    <Smartphone className="h-3.5 w-3.5 text-emerald-600" />
                    Default Mobile App Screen
                  </label>
                  <input
                    type="text"
                    value={appScreen}
                    onChange={(e) => {
                      setAppScreen(e.target.value);
                      setDirty(true);
                    }}
                    placeholder="/cleaner-activities?locationId={locationId}"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 md:mt-[34px]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Message Templates */}
          {activeTab === "message" && (
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                  Notification Title Template
                </label>
                <input
                  type="text"
                  value={titleTemplate}
                  onChange={(e) => {
                    setTitleTemplate(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="e.g. Cleaning Completed - {locationName}"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                  Notification Body Template
                </label>
                <textarea
                  rows={2}
                  value={bodyTemplate}
                  onChange={(e) => {
                    setBodyTemplate(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="e.g. {cleanerName} completed cleaning at {locationName} ({score}/10)"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          {/* Tab 3: Role-Wise Mobile App Redirect Overrides */}
          {activeTab === "overrides" && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Optional: override where each role is redirected in the mobile app when tapping this notification. Leave blank to use the default mobile route.
              </p>
              {targetRoles.length === 0 ? (
                <p className="text-xs text-amber-600">Select at least one target role in Audience &amp; Routing.</p>
              ) : (
                <div className="space-y-2">
                  {targetRoles.map((rKey) => {
                    const roleLabel =
                      ROLE_OPTIONS.find((r) => r.key === rKey)?.label || rKey;
                    return (
                      <div key={rKey} className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 sm:w-32 shrink-0">
                          {roleLabel}
                        </span>
                        <input
                          type="text"
                          value={roleAppRedirects?.[rKey] || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setRoleAppRedirects((prev) => ({
                              ...(prev || {}),
                              [rKey]: val,
                            }));
                            setDirty(true);
                          }}
                          placeholder={appScreen || "/cleaner-activities"}
                          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400">
                Placeholders: {"{companyId}"}, {"{locationId}"}, {"{locationName}"}, {"{cleanerName}"}, {"{score}"}, {"{reviewId}"}, {"{escalationId}"}, {"{requestId}"}
              </span>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  disabled={isSaving}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Reset Defaults
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!dirty || isSaving}
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white transition-colors cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Rule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function NotificationManagementPage() {
  const user = useSelector((state) => state?.auth?.user);
  const isSuperAdmin = Number(user?.role_id) === 1;
  const { companyId: ctxCompanyId } = useCompanyId();

  const { data: companiesRes, isLoading: loadingCompanies } = useCompanies(
    1,
    200,
  );
  const companies = useMemo(() => {
    return (
      companiesRes?.data ||
      companiesRes?.companies ||
      (Array.isArray(companiesRes) ? companiesRes : [])
    );
  }, [companiesRes]);

  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [testTitle, setTestTitle] = useState("SaafAI Test Notification");
  const [testBody, setTestBody] = useState(
    "This is a test push notification from Super Admin Notification Management.",
  );
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    if (selectedCompanyId) return;
    if (ctxCompanyId) {
      setSelectedCompanyId(String(ctxCompanyId));
    } else if (companies.length > 0) {
      setSelectedCompanyId(String(companies[0].id));
    }
  }, [ctxCompanyId, companies, selectedCompanyId]);

  const { data: companyPrefs, isLoading: loadingPrefs } =
    useCompanyNotificationPreferences(
      selectedCompanyId,
      Boolean(isSuperAdmin && selectedCompanyId),
    );
  const updateCompanyMut =
    useUpdateCompanyNotificationPreferences(selectedCompanyId);

  const catalog = companyPrefs?.catalog || [];
  const eventCatalog = catalog.filter((c) => c.group !== "iot");
  const iotCatalog = catalog.filter((c) => c.group === "iot");

  const handleToggleCategory = (catKey, nextVal) => {
    const current = companyPrefs?.enabled_categories || {};
    updateCompanyMut.mutate({
      enabled_categories: {
        ...current,
        [catKey]: nextVal,
      },
    });
  };

  const handleSaveRule = (catKey, ruleObj) => {
    const currentRules = companyPrefs?.rule_configs || {};
    const currentEnabled = companyPrefs?.enabled_categories || {};
    updateCompanyMut.mutate({
      enabled_categories: {
        ...currentEnabled,
        [catKey]: Boolean(ruleObj.enabled),
      },
      rule_configs: {
        ...currentRules,
        [catKey]: ruleObj,
      },
    });
  };

  const handleSendTestPush = async (e) => {
    e.preventDefault();
    if (!selectedCompanyId) {
      toast.error("Please select an organization first");
      return;
    }
    setSendingTest(true);
    setTestResult(null);
    try {
      const res = await axiosInstance.post("/fcm/test-push", {
        companyId: selectedCompanyId,
        title: testTitle,
        body: testBody,
      });
      setTestResult({ ok: true, data: res.data });
      toast.success("Test push request completed");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to send test push";
      setTestResult({ ok: false, error: msg, data: err?.response?.data });
      toast.error(msg);
    } finally {
      setSendingTest(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 text-center space-y-3 shadow-sm">
          <AlertCircle className="h-10 w-10 text-red-500 mx-auto" />
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">
            Super Admin Access Required
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Only Super Admins can manage organization-level notification access.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Notification Management (Super Admin)
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Control which notifications each organization receives, target user roles, and Web + Mobile click redirects
              </p>
            </div>
          </div>

          {/* Organization Picker */}
          <div className="flex items-center gap-2.5 min-w-[260px]">
            <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={selectedCompanyId}
              onChange={(e) => {
                setSelectedCompanyId(e.target.value);
                setTestResult(null);
              }}
              disabled={loadingCompanies}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Organization...</option>
              {companies.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name} (ID: {c.id})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Company Category Access & Dynamic Rules */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/80">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Dynamic Notification Rules &amp; Redirection
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click &ldquo;Configure&rdquo; on any event to customize target roles, Web Dashboard URL, and Mobile App deep-link.
              </p>
            </div>

            <div className="p-6 space-y-6">
              {!selectedCompanyId ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  Select an organization above to configure its notification rules.
                </div>
              ) : loadingPrefs ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-14 rounded-xl bg-slate-100 dark:bg-slate-700/50 animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <>
                  {/* Event-based */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <CalendarCheck className="h-3.5 w-3.5 text-indigo-500" />
                      Event-Based Notifications
                    </p>
                    <div className="divide-y divide-slate-100 dark:divide-slate-700 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                      {eventCatalog.map((cat) => (
                        <NotificationRuleCard
                          key={`${selectedCompanyId}_${cat.key}_${cat.updated_at || ""}`}
                          cat={cat}
                          isSaving={updateCompanyMut.isPending}
                          onToggleEnabled={handleToggleCategory}
                          onSaveRule={handleSaveRule}
                        />
                      ))}
                    </div>
                  </div>

                  {/* IoT-based */}
                  {iotCatalog.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <Cpu className="h-3.5 w-3.5 text-cyan-600" />
                          IoT Sensor-Based Notifications
                        </p>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                          Not Implemented Yet
                        </span>
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-700 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden opacity-80">
                        {iotCatalog.map((cat) => (
                          <NotificationRuleCard
                            key={`${selectedCompanyId}_${cat.key}`}
                            cat={cat}
                            isSaving={updateCompanyMut.isPending}
                            onToggleEnabled={handleToggleCategory}
                            onSaveRule={handleSaveRule}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right: Test Push Sender */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden h-fit">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/80">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Send className="h-4 w-4 text-indigo-600" />
                Send Test Push
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Trigger a test FCM push to all eligible devices in the selected organization
              </p>
            </div>

            <form onSubmit={handleSendTestPush} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Company ID
                </label>
                <input
                  type="text"
                  readOnly
                  value={selectedCompanyId || "None"}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900/60 px-3 py-2 text-xs text-slate-700 dark:text-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Notification Title
                </label>
                <input
                  type="text"
                  required
                  value={testTitle}
                  onChange={(e) => setTestTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Notification Body
                </label>
                <textarea
                  rows={3}
                  required
                  value={testBody}
                  onChange={(e) => setTestBody(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={sendingTest || !selectedCompanyId}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold py-2.5 px-4 transition-colors cursor-pointer"
              >
                {sendingTest ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Test Push
                  </>
                )}
              </button>

              {testResult && (
                <div
                  className={`rounded-xl border p-3 text-xs space-y-1 ${
                    testResult.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
                      : "border-red-200 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    {testResult.ok ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" />
                    )}
                    <span>
                      {testResult.ok ? "Push Dispatched" : testResult.error}
                    </span>
                  </div>
                  {testResult.data && (
                    <pre className="text-[11px] overflow-x-auto whitespace-pre-wrap opacity-90">
                      {JSON.stringify(testResult.data, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
