"use client";

import React, { useState } from "react";
import { X, Bell, Shield, Mail, Cpu, CalendarCheck } from "lucide-react";
import { useSelector } from "react-redux";
import {
  useUserNotificationPreferences,
  useUpdateUserNotificationPreferences,
  useCompanyNotificationPreferences,
  useUpdateCompanyNotificationPreferences,
} from "@/features/notification/notificationCenter.queries";

function ToggleSwitch({ checked, onChange, disabled = false }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none disabled:opacity-40 ${
        checked ? "bg-indigo-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
          checked ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export default function NotificationPreferencesModal({
  isOpen,
  onClose,
  companyId,
}) {
  const user = useSelector((state) => state?.auth?.user);
  const isSuperAdmin = Number(user?.role_id) === 1;
  const [tab, setTab] = useState("user");

  const { data: userPrefs, isLoading: loadingUser } =
    useUserNotificationPreferences(companyId, isOpen);
  const updateUserMut = useUpdateUserNotificationPreferences(companyId);

  const { data: companyPrefs, isLoading: loadingCompany } =
    useCompanyNotificationPreferences(companyId, isOpen && isSuperAdmin);
  const updateCompanyMut = useUpdateCompanyNotificationPreferences(companyId);

  if (!isOpen) return null;

  const availableCategories = userPrefs?.available_categories || [];
  const eventCategories = availableCategories.filter((c) => c.group !== "iot");
  const iotCategories = availableCategories.filter((c) => c.group === "iot");

  const handleToggleUserMaster = (field, nextVal) => {
    updateUserMut.mutate({
      [field]: nextVal,
    });
  };

  const handleToggleUserCategory = (catKey, channel, nextVal) => {
    const current = userPrefs?.preferences?.[catKey] || {
      push: true,
      in_app: true,
    };
    updateUserMut.mutate({
      preferences: {
        [catKey]: {
          ...current,
          [channel]: nextVal,
        },
      },
    });
  };

  const handleToggleCompanyCategory = (catKey, nextVal) => {
    const current = companyPrefs?.enabled_categories || {};
    updateCompanyMut.mutate({
      ...current,
      [catKey]: nextVal,
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-indigo-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Notification Settings
              </h3>
              <p className="text-xs text-slate-500">
                Customize which push &amp; dashboard notifications you receive
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Super Admin Tabs */}
        {isSuperAdmin && companyId && (
          <div className="px-6 pt-3 border-b border-slate-200 flex gap-4 bg-white">
            <button
              type="button"
              onClick={() => setTab("user")}
              className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                tab === "user"
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Bell className="h-3.5 w-3.5" />
              My Preferences
            </button>
            <button
              type="button"
              onClick={() => setTab("company")}
              className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                tab === "company"
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              Company Access (Super Admin)
            </button>
          </div>
        )}

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {tab === "user" ? (
            loadingUser ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : (
              <>
                {/* Master Toggles */}
                <div className="space-y-2.5">
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Enable Push Notifications
                      </p>
                      <p className="text-xs text-slate-500">
                        Master switch for desktop &amp; mobile push alerts
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={Boolean(userPrefs?.push_enabled ?? true)}
                      disabled={updateUserMut.isPending}
                      onChange={(val) => handleToggleUserMaster("push_enabled", val)}
                    />
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Mail className="h-4 w-4 text-slate-500" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          Scheduled Email Reports
                        </p>
                        <p className="text-xs text-slate-500">
                          Receive automated daily washroom PDF reports by email
                        </p>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={Boolean(userPrefs?.email_enabled ?? true)}
                      disabled={updateUserMut.isPending}
                      onChange={(val) => handleToggleUserMaster("email_enabled", val)}
                    />
                  </div>
                </div>

                {/* Event-Based Categories */}
                {eventCategories.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <CalendarCheck className="h-3.5 w-3.5 text-indigo-500" />
                      Event-Based Notifications
                    </p>
                    <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
                      {eventCategories.map((cat) => (
                        <div
                          key={cat.key}
                          className="p-3.5 bg-white flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900">
                              {cat.label}
                            </p>
                            <p className="text-xs text-slate-500">{cat.description}</p>
                          </div>
                          <div className="flex items-center gap-4 shrink-0">
                            <div className="flex flex-col items-center gap-1">
                              <span className="text-[10px] font-semibold text-slate-500">
                                Push
                              </span>
                              <ToggleSwitch
                                checked={cat.push && Boolean(userPrefs?.push_enabled ?? true)}
                                disabled={
                                  !(userPrefs?.push_enabled ?? true) ||
                                  updateUserMut.isPending
                                }
                                onChange={(val) =>
                                  handleToggleUserCategory(cat.key, "push", val)
                                }
                              />
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <span className="text-[10px] font-semibold text-slate-500">
                                Bell
                              </span>
                              <ToggleSwitch
                                checked={cat.in_app}
                                disabled={updateUserMut.isPending}
                                onChange={(val) =>
                                  handleToggleUserCategory(cat.key, "in_app", val)
                                }
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* IoT Sensor Categories */}
                {iotCategories.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Cpu className="h-3.5 w-3.5 text-cyan-600" />
                      IoT Sensor-Based Notifications
                    </p>
                    <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
                      {iotCategories.map((cat) => (
                        <div
                          key={cat.key}
                          className="p-3.5 bg-white flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900">
                              {cat.label}
                            </p>
                            <p className="text-xs text-slate-500">{cat.description}</p>
                          </div>
                          <div className="flex items-center gap-4 shrink-0">
                            <div className="flex flex-col items-center gap-1">
                              <span className="text-[10px] font-semibold text-slate-500">
                                Push
                              </span>
                              <ToggleSwitch
                                checked={cat.push && Boolean(userPrefs?.push_enabled ?? true)}
                                disabled={
                                  !(userPrefs?.push_enabled ?? true) ||
                                  updateUserMut.isPending
                                }
                                onChange={(val) =>
                                  handleToggleUserCategory(cat.key, "push", val)
                                }
                              />
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <span className="text-[10px] font-semibold text-slate-500">
                                Bell
                              </span>
                              <ToggleSwitch
                                checked={cat.in_app}
                                disabled={updateUserMut.isPending}
                                onChange={(val) =>
                                  handleToggleUserCategory(cat.key, "in_app", val)
                                }
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {availableCategories.length === 0 && (
                  <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                    No notification categories are enabled for this organization.
                  </div>
                )}
              </>
            )
          ) : loadingCompany ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-800">
                Only notification categories enabled below will be available to
                users in this organization.
              </div>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
                {(companyPrefs?.catalog || []).map((cat) => (
                  <div
                    key={cat.key}
                    className="p-3.5 bg-white flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-slate-900">
                          {cat.label}
                        </p>
                        <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {cat.group === "iot" ? "IoT" : "Event"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{cat.description}</p>
                    </div>
                    <ToggleSwitch
                      checked={Boolean(cat.company_enabled)}
                      disabled={updateCompanyMut.isPending}
                      onChange={(val) => handleToggleCompanyCategory(cat.key, val)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
