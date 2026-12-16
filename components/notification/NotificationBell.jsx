"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import {
  Bell,
  X,
  Check,
  CheckCheck,
  Settings,
  Search,
  AlertTriangle,
  TrendingUp,
  Sparkles,
  Scale,
  ShieldAlert,
  Clock,
  ExternalLink,
  Inbox,
  Trash2,
} from "lucide-react";
import {
  markAsRead,
  markAllAsRead,
  clearAllNotifications,
  clearNotification,
} from "@/features/notification/notification.slice";
import {
  useNotificationsFeed,
  NOTIF_KEYS,
} from "@/features/notification/notificationCenter.queries";
import NotificationCenterApi from "@/features/notification/notificationCenter.api";
import NotificationPreferencesModal from "./NotificationPreferencesModal";
import { useQueryClient } from "@tanstack/react-query";
import { useCompanyId } from "@/providers/CompanyProvider";

function getNotificationMeta(category, data = {}) {
  const cat = String(category || "").toLowerCase();
  const type = String(data?.type || "").toLowerCase();

  if (cat === "sla_breach" || type.includes("breach")) {
    return {
      icon: AlertTriangle,
      label: "SLA Breach",
      iconBg: "bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400",
      badge: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
    };
  }
  if (cat === "sla_escalation" || type.includes("escalation") || type.includes("retry")) {
    return {
      icon: TrendingUp,
      label: "SLA Escalation",
      iconBg: "bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
      badge: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
    };
  }
  if (cat === "cleaning_requests" || type.includes("cleaning") || type.includes("task")) {
    return {
      icon: Sparkles,
      label: "Cleaning Task",
      iconBg: "bg-sky-100 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400",
      badge: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800",
    };
  }
  if (cat === "sla_penalty" || type.includes("penalty") || type.includes("bill")) {
    return {
      icon: Scale,
      label: "SLA Penalty",
      iconBg: "bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400",
      badge: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800",
    };
  }
  if (cat === "disputes" || type.includes("dispute")) {
    return {
      icon: ShieldAlert,
      label: "Dispute",
      iconBg: "bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400",
      badge: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800",
    };
  }

  return {
    icon: Bell,
    label: "Alert",
    iconBg: "bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800",
  };
}

function formatTimeDetails(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);

  let relative = "Just now";
  if (diffSec >= 60 && diffSec < 3600) relative = `${Math.floor(diffSec / 60)}m ago`;
  else if (diffSec >= 3600 && diffSec < 86400) relative = `${Math.floor(diffSec / 3600)}h ago`;
  else if (diffSec >= 86400) relative = `${Math.floor(diffSec / 86400)}d ago`;

  const exact = date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return `${exact} · ${relative}`;
}

const NotificationBell = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { companyId: ctxCompanyId } = useCompanyId();

  const userId = useSelector((state) => state?.auth?.user?.id);
  const userRoleId = useSelector((state) => state?.auth?.user?.role_id);
  const userCompanyId = useSelector((state) => state?.auth?.user?.company_id);
  const companyId = ctxCompanyId || userCompanyId;
  const isSuperAdmin = Number(userRoleId) === 1;

  const { notifications: liveNotifications, unreadCount: liveUnread } = useSelector(
    (state) => state.notifications,
  );
  const { data: feedData, refetch: refetchFeed, isFetching } = useNotificationsFeed(
    Boolean(userId),
  );

  const notifications = useMemo(() => {
    const dbNotifications = (feedData?.items || []).map((n) => ({
      id: `db_${n.id}`,
      dbId: n.id,
      category: n.category,
      title: n.title,
      body: n.body,
      read: Boolean(n.is_read),
      timestamp: n.created_at,
      link_url: n.link_url,
      data: n.metadata || {},
    }));
    return [...liveNotifications, ...dbNotifications];
  }, [liveNotifications, feedData?.items]);

  const unreadCount = Math.max(liveUnread, feedData?.unreadCount || 0);

  const [isOpen, setIsOpen] = useState(false);
  const [isPrefsOpen, setIsPrefsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState("all"); // "all" | "unread"

  // Close modal on Escape & prevent background scroll
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const handleEsc = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (filterTab === "unread" && n.read) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const title = String(n.title || "").toLowerCase();
        const body = String(n.body || "").toLowerCase();
        const cat = String(n.category || "").toLowerCase();
        if (!title.includes(q) && !body.includes(q) && !cat.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [notifications, filterTab, searchQuery]);

  const handleNotificationClick = async (notification) => {
    if (notification.dbId) {
      NotificationCenterApi.markAsRead(notification.dbId)
        .then(() => queryClient.invalidateQueries({ queryKey: NOTIF_KEYS.list() }))
        .catch(() => {});
    } else {
      dispatch(markAsRead(notification.id));
    }

    setIsOpen(false);

    const targetCompanyId =
      notification.data?.company_id || notification.data?.companyId || companyId;
    const fallbackDashboardUrl = isSuperAdmin
      ? "/dashboard"
      : targetCompanyId
      ? `/clientDashboard/${targetCompanyId}`
      : "/";

    if (notification.link_url) {
      if (notification.link_url === "/dashboard" && !isSuperAdmin) {
        router.push(fallbackDashboardUrl);
        return;
      }
      router.push(notification.link_url);
      return;
    }

    const cat = String(notification.category || "").toLowerCase();
    const { type, reviewId, taskId, escalationId } = notification.data || {};
    const typeUpper = String(type || "").toUpperCase();

    if (
      cat === "disputes" ||
      typeUpper.startsWith("SLA_DISPUTE") ||
      typeUpper.includes("DISPUTE") ||
      typeUpper.includes("BILL")
    ) {
      router.push(`/sla-billing${targetCompanyId ? `?companyId=${targetCompanyId}` : ""}`);
    } else if (cat === "sla_penalty" || typeUpper.startsWith("SLA_PENALTY")) {
      router.push(`/sla-penalty${targetCompanyId ? `?companyId=${targetCompanyId}` : ""}`);
    } else if (
      cat === "sla_breach" ||
      cat === "sla_escalation" ||
      typeUpper.startsWith("SLA_BREACH") ||
      typeUpper.includes("ESCALATION") ||
      escalationId
    ) {
      router.push("/sla-logs");
    } else if (
      cat === "cleaning_requests" ||
      typeUpper.includes("CLEANING") ||
      typeUpper.includes("TASK") ||
      taskId
    ) {
      router.push(`/cleaning-tasks${targetCompanyId ? `?companyId=${targetCompanyId}` : ""}`);
    } else if (type === "review" || reviewId) {
      router.push(
        reviewId
          ? `/score-management?reviewId=${reviewId}&autoOpen=true`
          : "/score-management",
      );
    } else {
      router.push(fallbackDashboardUrl);
    }
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllAsRead());
    NotificationCenterApi.markAllAsRead()
      .then(() => queryClient.invalidateQueries({ queryKey: NOTIF_KEYS.list() }))
      .catch(() => {});
  };

  const handleClearAll = async () => {
    dispatch(clearAllNotifications());
    queryClient.setQueryData(NOTIF_KEYS.list(), (old) => ({
      ...(old || {}),
      items: [],
      total: 0,
      unreadCount: 0,
    }));
    try {
      await NotificationCenterApi.clearAllNotifications();
      queryClient.invalidateQueries({ queryKey: NOTIF_KEYS.all });
    } catch {
      // Keep cleared in UI if offline/pending
    }
  };

  const handleDismissOne = async (e, notification) => {
    e.stopPropagation();
    if (notification.dbId) {
      queryClient.setQueryData(NOTIF_KEYS.list(), (old) => {
        if (!old?.items) return old;
        const remaining = old.items.filter((i) => i.id !== notification.dbId);
        return {
          ...old,
          items: remaining,
          total: Math.max(0, (old.total || remaining.length) - 1),
          unreadCount: notification.read
            ? old.unreadCount
            : Math.max(0, (old.unreadCount || 0) - 1),
        };
      });
      NotificationCenterApi.clearNotification(notification.dbId)
        .then(() => queryClient.invalidateQueries({ queryKey: NOTIF_KEYS.all }))
        .catch(() => {});
    } else {
      dispatch(clearNotification(notification.id));
    }
  };

  return (
    <>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(true);
          refetchFeed();
        }}
        className="cursor-pointer relative p-2 sm:p-2.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors touch-manipulation"
        aria-label="Notifications"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <Bell className="w-5 h-5 sm:w-6 sm:h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm ring-2 ring-white dark:ring-slate-900">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Modern Centered Notification Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-3 sm:p-6"
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Notifications Center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden animate-fade-in"
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base truncate">
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 text-[11px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 rounded-full">
                        {unreadCount} unread
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Real-time alerts, tasks, SLA updates &amp; disputes
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    title="Mark all as read"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 rounded-lg transition-colors cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Mark all read</span>
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    title="Clear all notifications"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Clear all</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setIsPrefsOpen(true);
                  }}
                  title="Notification Settings"
                  className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close modal"
                  className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search & Tabs Bar */}
            <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 w-fit">
                <button
                  type="button"
                  onClick={() => setFilterTab("all")}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    filterTab === "all"
                      ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
                  }`}
                >
                  All ({notifications.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterTab("unread")}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    filterTab === "unread"
                      ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
                  }`}
                >
                  Unread ({unreadCount})
                </button>
              </div>

              <div className="relative flex-1 sm:max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notifications..."
                  className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Notification List */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {filteredNotifications.length === 0 ? (
                <div className="py-14 px-6 text-center">
                  <Inbox className="w-11 h-11 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {searchQuery
                      ? "No matching notifications"
                      : filterTab === "unread"
                      ? "You're all caught up!"
                      : "No notifications yet"}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {searchQuery
                      ? "Try a different keyword."
                      : "New alerts will appear here automatically."}
                  </p>
                </div>
              ) : (
                filteredNotifications.map((notification) => {
                  const meta = getNotificationMeta(
                    notification.category,
                    notification.data,
                  );
                  const IconComp = meta.icon;

                  return (
                    <div
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className={`px-5 py-3.5 flex items-start gap-3.5 cursor-pointer transition-colors ${
                        notification.read
                          ? "bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                          : "bg-indigo-50/45 dark:bg-indigo-950/20 hover:bg-indigo-50/75"
                      }`}
                    >
                      {/* Category Icon */}
                      <div
                        className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${meta.iconBg}`}
                      >
                        <IconComp className="w-4 h-4" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {notification.title}
                          </h4>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${meta.badge}`}
                          >
                            {meta.label}
                          </span>
                          {!notification.read && (
                            <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                          )}
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                          {notification.body}
                        </p>

                        <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-400">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{formatTimeDetails(notification.timestamp)}</span>
                        </div>
                      </div>

                      {/* Quick Actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        {!notification.read && notification.dbId && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              NotificationCenterApi.markAsRead(notification.dbId)
                                .then(() =>
                                  queryClient.invalidateQueries({
                                    queryKey: NOTIF_KEYS.list(),
                                  }),
                                )
                                .catch(() => {});
                            }}
                            title="Mark as read"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => handleDismissOne(e, notification)}
                          title="Remove notification"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-400">
                {isFetching ? "Syncing..." : `Showing ${filteredNotifications.length} of ${notifications.length}`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  router.push("/notifications");
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg transition-colors cursor-pointer"
              >
                View full history
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <NotificationPreferencesModal
        isOpen={isPrefsOpen}
        onClose={() => setIsPrefsOpen(false)}
        companyId={companyId}
      />
    </>
  );
};

export default NotificationBell;
