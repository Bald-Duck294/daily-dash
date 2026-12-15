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
} from "lucide-react";
import axiosInstance from "@/shared/api/axios.instance";
import { useCompanyId } from "@/providers/CompanyProvider";
import { useCompanies } from "@/features/companies/queries/companies.queries";
import {
  useCompanyNotificationPreferences,
  useUpdateCompanyNotificationPreferences,
} from "@/features/notification/notificationCenter.queries";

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
  const [testTitle, setTestTitle] = useState(
    "SaafAI Test Notification",
  );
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
      ...current,
      [catKey]: nextVal,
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
      <div className="max-w-6xl mx-auto space-y-6">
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
                Control which notification categories each organization can access and send test pushes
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
          {/* Left: Company Category Access */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/80">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Organization Notification Categories
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Only categories enabled here will be visible and configurable by users in this organization.
              </p>
            </div>

            <div className="p-6 space-y-6">
              {!selectedCompanyId ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  Select an organization above to configure its notification categories.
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
                        <div
                          key={cat.key}
                          className="p-4 bg-white dark:bg-slate-800/60 flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">
                              {cat.label}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {cat.description}
                            </p>
                          </div>
                          <ToggleSwitch
                            label={cat.label}
                            checked={Boolean(cat.company_enabled)}
                            disabled={updateCompanyMut.isPending}
                            onChange={(val) =>
                              handleToggleCategory(cat.key, val)
                            }
                          />
                        </div>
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
                          <div
                            key={cat.key}
                            className="p-4 bg-white dark:bg-slate-800/60 flex items-center justify-between gap-4"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 dark:text-white">
                                {cat.label}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {cat.description}
                              </p>
                            </div>
                            <ToggleSwitch
                              label={cat.label}
                              checked={Boolean(cat.company_enabled)}
                              disabled={updateCompanyMut.isPending}
                              onChange={(val) =>
                                handleToggleCategory(cat.key, val)
                              }
                            />
                          </div>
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
                Trigger a test FCM push to all active devices in the selected organization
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
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold py-2.5 px-4 transition-colors"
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
