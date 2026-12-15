"use client";

import React, { useState } from "react";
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
} from "lucide-react";
import NotificationCenterApi from "@/features/notification/notificationCenter.api";
import { NOTIF_KEYS } from "@/features/notification/notificationCenter.queries";

export default function NotificationsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useSelector((state) => state?.auth?.user);
  const isSuperAdmin = Number(user?.role_id) === 1;

  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [...NOTIF_KEYS.all, "history", { unreadOnly, page, limit }],
    queryFn: () =>
      NotificationCenterApi.getNotifications({ unreadOnly, page, limit }),
    keepPreviousData: true,
  });

  const items = data?.items || [];
  const total = data?.total ?? items.length;
  const unreadCount = data?.unreadCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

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
    if (item.link_url) {
      router.push(item.link_url);
    }
  };

  const formatTime = (ts) => {
    if (!ts) return "";
    try {
      return new Date(ts).toLocaleString();
    } catch {
      return "";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Notifications
                </h1>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
                    {unreadCount} unread
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                View your recent alerts, escalations, and SLA updates
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <CheckCheck className="h-4 w-4 text-emerald-600" />
                Mark All Read
              </button>
            )}
            {user?.id && (
              <button
                type="button"
                onClick={() => router.push(`/settings/${user.id}`)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <Settings className="h-4 w-4" />
                Preferences
              </button>
            )}
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => router.push("/notification-management")}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              >
                <Shield className="h-4 w-4" />
                Super Admin Console
              </button>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center justify-between">
          <div className="inline-flex rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-1">
            <button
              type="button"
              onClick={() => {
                setUnreadOnly(false);
                setPage(1);
              }}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                !unreadOnly
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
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
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                unreadOnly
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
              }`}
            >
              Unread Only
            </button>
          </div>
          {isFetching && !isLoading && (
            <span className="text-xs text-slate-400">Refreshing...</span>
          )}
        </div>

        {/* List */}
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
            <div className="p-12 text-center">
              <Inbox className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {unreadOnly ? "No unread notifications" : "No notifications yet"}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Alerts, escalations, and SLA updates will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {items.map((item) => {
                const isRead = Boolean(item.is_read);
                return (
                  <div
                    key={item.id}
                    className={`p-4 sm:px-6 flex items-start justify-between gap-4 transition-colors ${
                      isRead
                        ? "bg-white dark:bg-slate-800"
                        : "bg-indigo-50/50 dark:bg-indigo-950/20"
                    }`}
                  >
                    <div
                      onClick={() => handleOpenItem(item)}
                      className={`min-w-0 flex-1 ${
                        item.link_url ? "cursor-pointer group" : ""
                      }`}
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        {!isRead && (
                          <span className="h-2 w-2 rounded-full bg-indigo-600 shrink-0" />
                        )}
                        <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {item.title}
                        </p>
                        {item.category && (
                          <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                            {item.category.replace(/_/g, " ")}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {item.body}
                      </p>
                      <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                        <span>{formatTime(item.created_at)}</span>
                        {item.link_url && (
                          <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-medium">
                            Open <ExternalLink className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                    </div>

                    {!isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(item.id)}
                        title="Mark as read"
                        className="p-2 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors shrink-0"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/80">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Page {page} of {totalPages} ({total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-700"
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
