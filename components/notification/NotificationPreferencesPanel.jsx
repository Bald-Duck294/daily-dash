"use client";

import React from "react";
import { Bell, Mail, CalendarCheck, Cpu } from "lucide-react";
import {
  useUserNotificationPreferences,
  useUpdateUserNotificationPreferences,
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
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-1 disabled:opacity-40 ${
        checked ? "bg-orange-500" : "bg-slate-300 dark:bg-slate-600"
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

export default function NotificationPreferencesPanel({ companyId }) {
  const { data: userPrefs, isLoading } = useUserNotificationPreferences(
    companyId,
    true,
  );
  const updateUserMut = useUpdateUserNotificationPreferences(companyId);

  const availableCategories = userPrefs?.available_categories || [];
  const eventCategories = availableCategories.filter((c) => c.group !== "iot");
  const iotCategories = availableCategories.filter((c) => c.group === "iot");

  const handleToggleMaster = (field, nextVal) => {
    updateUserMut.mutate({ [field]: nextVal });
  };

  const handleToggleCategory = (catKey, channel, nextVal) => {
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

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400">
            <Bell size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Notification Preferences
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Control which push, dashboard bell, and email notifications you receive
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {isLoading ? (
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
            {/* Master Toggles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-orange-200/80 dark:border-orange-900/40 bg-orange-50/50 dark:bg-orange-950/20 p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Enable Push Notifications
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Master switch for desktop &amp; mobile push alerts
                  </p>
                </div>
                <ToggleSwitch
                  label="Enable Push Notifications"
                  checked={Boolean(userPrefs?.push_enabled ?? true)}
                  disabled={updateUserMut.isPending}
                  onChange={(val) => handleToggleMaster("push_enabled", val)}
                />
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Scheduled Email Reports
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Receive automated daily washroom PDF reports by email
                    </p>
                  </div>
                </div>
                <ToggleSwitch
                  label="Scheduled Email Reports"
                  checked={Boolean(userPrefs?.email_enabled ?? true)}
                  disabled={updateUserMut.isPending}
                  onChange={(val) => handleToggleMaster("email_enabled", val)}
                />
              </div>
            </div>

            {/* Event-Based Categories */}
            {eventCategories.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <CalendarCheck className="h-3.5 w-3.5 text-orange-500" />
                  Event-Based Notifications
                </p>
                <div className="divide-y divide-slate-100 dark:divide-slate-700 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                  {eventCategories.map((cat) => (
                    <div
                      key={cat.key}
                      className="px-4 py-2.5 bg-white dark:bg-slate-800/60 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {cat.label}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {cat.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-5 shrink-0">
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            Push
                          </span>
                          <ToggleSwitch
                            label={`${cat.label} Push`}
                            checked={cat.push && Boolean(userPrefs?.push_enabled ?? true)}
                            disabled={
                              !(userPrefs?.push_enabled ?? true) ||
                              updateUserMut.isPending
                            }
                            onChange={(val) =>
                              handleToggleCategory(cat.key, "push", val)
                            }
                          />
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            Bell
                          </span>
                          <ToggleSwitch
                            label={`${cat.label} Bell`}
                            checked={cat.in_app}
                            disabled={updateUserMut.isPending}
                            onChange={(val) =>
                              handleToggleCategory(cat.key, "in_app", val)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* IoT Sensor Categories (only shown if enabled for company) */}
            {iotCategories.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5 text-cyan-600" />
                  IoT Sensor-Based Notifications
                </p>
                <div className="divide-y divide-slate-100 dark:divide-slate-700 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                  {iotCategories.map((cat) => (
                    <div
                      key={cat.key}
                      className="px-4 py-2.5 bg-white dark:bg-slate-800/60 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {cat.label}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {cat.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-5 shrink-0">
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            Push
                          </span>
                          <ToggleSwitch
                            label={`${cat.label} Push`}
                            checked={cat.push && Boolean(userPrefs?.push_enabled ?? true)}
                            disabled={
                              !(userPrefs?.push_enabled ?? true) ||
                              updateUserMut.isPending
                            }
                            onChange={(val) =>
                              handleToggleCategory(cat.key, "push", val)
                            }
                          />
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            Bell
                          </span>
                          <ToggleSwitch
                            label={`${cat.label} Bell`}
                            checked={cat.in_app}
                            disabled={updateUserMut.isPending}
                            onChange={(val) =>
                              handleToggleCategory(cat.key, "in_app", val)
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
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-600 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No notification categories are enabled for your organization yet.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
