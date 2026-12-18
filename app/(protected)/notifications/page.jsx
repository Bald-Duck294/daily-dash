"use client";

import React, { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Bell,
  CheckCheck,
  Check,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Inbox,
  ArrowLeft,
  Clock,
  Search,
} from "lucide-react";
import NotificationCenterApi from "@/features/notification/notificationCenter.api";
import { NOTIF_KEYS } from "@/features/notification/notificationCenter.queries";

const CATEGORY_STYLES = {
  cleaning_started:
    "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/40 dark:text-teal-300 dark:border-teal-800",
  cleaning_completed:
    "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800",
  cleaning_request_raised:
    "bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-900/40 dark:text-cyan-300 dark:border-cyan-800",
  cleaning_task_assigned:
    "bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-900/40 dark:text-sky-300 dark:border-sky-800",
  cleaning_request_resolved:
    "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-300 dark:border-green-800",
  cleaning_requests:
    "bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-900/40 dark:text-sky-300 dark:border-sky-800",
  sla_breach:
    "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-800",
  sla_retry_submitted:
    "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800",
  sla_restored:
    "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800",
  sla_retry_failed:
    "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-800",
  sla_escalation:
    "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800",
  sla_manual_override:
    "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/40 dark:text-teal-300 dark:border-teal-800",
  sla_penalty:
    "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/40 dark:text-purple-300 dark:border-purple-800",
  dispute_raised:
    "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-800",
  dispute_resolved:
    "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-300 dark:border-indigo-800",
  disputes:
    "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-800",
};

function formatSentTime(ts) {
  if (!ts) return { dateStr: "-", timeStr: "", relative: "" };
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return { dateStr: "-", timeStr: "", relative: "" };

  const dateStr = date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timeStr = date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  let relative = "Just now";
  if (diffSec >= 60 && diffSec < 3600) {
    relative = `${Math.floor(diffSec / 60)}m ago`;
  } else if (diffSec >= 3600 && diffSec < 86400) {
    relative = `${Math.floor(diffSec / 3600)}h ago`;
  } else if (diffSec >= 86400) {
    relative = `${Math.floor(diffSec / 86400)}d ago`;
  }

  return { dateStr, timeStr, relative };
}

export default function NotificationsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useSelector((state) => state?.auth?.user);
  const isSuperAdmin = Number(user?.role_id) === 1;

  const [unreadOnly, setUnreadOnly] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [...NOTIF_KEYS.all, "history", { unreadOnly, page, limit }],
    queryFn: () =>
      NotificationCenterApi.getNotifications({ unreadOnly, page, limit }),
    keepPreviousData: true,
  });

  const rawItems = useMemo(() => data?.items || [], [data?.items]);
  const total = data?.total ?? rawItems.length;
  const unreadCount = data?.unreadCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const items = useMemo(() => {
    return rawItems.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const title = String(item.title || "").toLowerCase();
        const body = String(item.body || "").toLowerCase();
        if (!title.includes(q) && !body.includes(q)) return false;
      }
      return true;
    });
  }, [rawItems, categoryFilter, searchQuery]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: NOTIF_KEYS.all });
  };

  const handleMarkRead = async (id) => {
    try {
      await NotificationCenterApi.markAsRead(id);
      invalidateAll();
    } catch {
      toast.error("Failed to mark notification as read");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await NotificationCenterApi.markAllAsRead();
      toast.success("All notifications marked as read");
      invalidateAll();
    } catch {
      toast.error("Failed to mark all as read");
    }
  };

  const handleOpenItem = async (item) => {
    if (!item.is_read) {
      await NotificationCenterApi.markAsRead(item.id).catch(() => {});
      invalidateAll();
    }
    const targetCompanyId =
      item.metadata?.company_id || item.company_id || user?.company_id;
    const fallbackDashboardUrl = isSuperAdmin
      ? "/dashboard"
      : targetCompanyId
      ? `/clientDashboard/${targetCompanyId}`
      : "/";

    if (item.link_url) {
      if (item.link_url === "/dashboard" && !isSuperAdmin) {
        router.push(fallbackDashboardUrl);
        return;
      }
      router.push(item.link_url);
      return;
    }

    const cat = String(item.category || "").toLowerCase();
    if (cat === "disputes") {
      router.push(`/sla-billing${targetCompanyId ? `?companyId=${targetCompanyId}` : ""}`);
    } else if (cat === "sla_penalty") {
      router.push(`/sla-penalty${targetCompanyId ? `?companyId=${targetCompanyId}` : ""}`);
    } else if (cat === "sla_breach" || cat === "sla_escalation") {
      router.push("/sla-logs");
    } else if (cat === "cleaning_requests") {
      router.push(`/cleaning-tasks${targetCompanyId ? `?companyId=${targetCompanyId}` : ""}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-5 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              title="Go Back"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="h-11 w-11 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Notifications Center
                </h1>
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                  {total} Total
                </span>
                {unreadCount > 0 && (
                  <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
                    {unreadCount} Unread
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Track all cleaning assignments, SLA breaches, escalations, and billing alerts with exact delivery timings
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 transition-colors cursor-pointer"
              >
                <CheckCheck className="h-4 w-4" />
                Mark All Read
              </button>
            )}
            {user?.id && (
              <button
                type="button"
                onClick={() => router.push(`/settings/${user.id}`)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Settings className="h-4 w-4" />
                Preferences
              </button>
            )}
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => router.push("/notification-management")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer"
              >
                <Shield className="h-4 w-4" />
                Super Admin Console
              </button>
            )}
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => {
                  setUnreadOnly(false);
                  setPage(1);
                }}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  !unreadOnly
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => {
                  setUnreadOnly(true);
                  setPage(1);
                }}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  unreadOnly
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                }`}
              >
                Unread Only
              </button>
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Categories</option>
              <option value="cleaning_started">Cleaning Started</option>
              <option value="cleaning_completed">Cleaning Completed</option>
              <option value="cleaning_request_raised">Cleaning Request Raised</option>
              <option value="cleaning_task_assigned">Cleaning Task Assigned</option>
              <option value="cleaning_request_resolved">Cleaning Request Resolved</option>
              <option value="sla_breach">SLA Breach</option>
              <option value="sla_retry_submitted">SLA Retry Submitted</option>
              <option value="sla_restored">SLA Restored</option>
              <option value="sla_retry_failed">SLA Retry Failed</option>
              <option value="sla_escalation">SLA Escalation</option>
              <option value="sla_manual_override">SLA Manual Override</option>
              <option value="sla_penalty">SLA Penalty</option>
              <option value="dispute_raised">Dispute Raised</option>
              <option value="dispute_resolved">Dispute Resolved</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            {isFetching && !isLoading && (
              <span className="text-xs text-slate-400">Refreshing...</span>
            )}
            <div className="relative w-full sm:w-64">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or message..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Notifications Table / List */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-16 rounded-xl bg-slate-100 dark:bg-slate-700/50 animate-pulse"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-14 text-center">
              <Inbox className="h-11 w-11 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {unreadOnly ? "No unread notifications" : "No notifications found"}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Alerts, cleaning tasks, escalations, and SLA updates will appear here.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table Header */}
              <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-700 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <div className="col-span-1">Sr. No.</div>
                <div className="col-span-6">Notification Details</div>
                <div className="col-span-2">Category</div>
                <div className="col-span-2">Sent Timing</div>
                <div className="col-span-1 text-right">Action</div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {items.map((item, idx) => {
                  const isRead = Boolean(item.is_read);
                  const srNo = (page - 1) * limit + idx + 1;
                  const { dateStr, timeStr, relative } = formatSentTime(
                    item.created_at,
                  );
                  const badgeStyle =
                    CATEGORY_STYLES[item.category] ||
                    "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600";

                  return (
                    <div
                      key={item.id}
                      className={`px-4 sm:px-6 py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-start md:items-center transition-colors ${
                        isRead
                          ? "bg-white dark:bg-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/80"
                          : "bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50/70"
                      }`}
                    >
                      {/* Sr. No. */}
                      <div className="md:col-span-1 flex items-center gap-2">
                        <span className="inline-flex items-center justify-center h-7 min-w-[28px] px-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                          #{srNo}
                        </span>
                        {!isRead && (
                          <span
                            title="Unread"
                            className="h-2 w-2 rounded-full bg-indigo-600 shrink-0"
                          />
                        )}
                      </div>

                      {/* Title & Body */}
                      <div
                        onClick={() => handleOpenItem(item)}
                        className={`md:col-span-6 min-w-0 ${
                          item.link_url ? "cursor-pointer group" : ""
                        }`}
                      >
                        <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                          {item.body}
                        </p>
                      </div>

                      {/* Category */}
                      <div className="md:col-span-2">
                        {item.category && (
                          <span
                            className={`inline-flex items-center text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${badgeStyle}`}
                          >
                            {item.category.replace(/_/g, " ")}
                          </span>
                        )}
                      </div>

                      {/* Sent Timing */}
                      <div className="md:col-span-2 text-xs text-slate-600 dark:text-slate-300">
                        <div className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                          <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{timeStr}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 pl-5">
                          {dateStr} {relative ? `· ${relative}` : ""}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="md:col-span-1 flex items-center md:justify-end gap-1.5">
                        {item.link_url && (
                          <button
                            type="button"
                            onClick={() => handleOpenItem(item)}
                            title="Open details"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-900/30 transition-colors cursor-pointer"
                          >
                            Open
                            <ExternalLink className="h-3 w-3" />
                          </button>
                        )}
                        {!isRead && (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(item.id)}
                            title="Mark as read"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors cursor-pointer"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between bg-slate-50/60 dark:bg-slate-800/80">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Page {page} of {totalPages} ({total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
