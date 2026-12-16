import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import NotificationCenterApi from "./notificationCenter.api";

export const NOTIF_KEYS = {
  all: ["notificationCenter"],
  list: () => [...NOTIF_KEYS.all, "list"],
  unreadCount: () => [...NOTIF_KEYS.all, "unreadCount"],
  userPrefs: (companyId) => [
    ...NOTIF_KEYS.all,
    "userPrefs",
    String(companyId || ""),
  ],
  companyPrefs: (companyId) => [
    ...NOTIF_KEYS.all,
    "companyPrefs",
    String(companyId || ""),
  ],
};

export const useNotificationsFeed = (enabled = true) => {
  return useQuery({
    queryKey: NOTIF_KEYS.list(),
    queryFn: () =>
      NotificationCenterApi.getNotifications({
        bellOnly: true,
        page: 1,
        limit: 25,
      }),
    enabled: Boolean(enabled),
    staleTime: 15000,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    retry: 2,
  });
};

export const useUnreadNotificationCount = (enabled = true) => {
  return useQuery({
    queryKey: NOTIF_KEYS.unreadCount(),
    queryFn: () => NotificationCenterApi.getUnreadCount(),
    enabled: Boolean(enabled),
    refetchInterval: 60000,
  });
};

export const useUserNotificationPreferences = (companyId, enabled = true) => {
  return useQuery({
    queryKey: NOTIF_KEYS.userPrefs(companyId),
    queryFn: () => NotificationCenterApi.getUserPreferences(companyId),
    enabled: Boolean(enabled),
  });
};

export const useUpdateUserNotificationPreferences = (companyId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) =>
      NotificationCenterApi.updateUserPreferences({ ...payload, companyId }),
    onSuccess: () => {
      toast.success("Notification preferences saved");
      qc.invalidateQueries({ queryKey: NOTIF_KEYS.userPrefs(companyId) });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to save preferences");
    },
  });
};

export const useCompanyNotificationPreferences = (
  companyId,
  enabled = true,
) => {
  return useQuery({
    queryKey: NOTIF_KEYS.companyPrefs(companyId),
    queryFn: () => NotificationCenterApi.getCompanyPreferences(companyId),
    enabled: Boolean(enabled && companyId),
  });
};

export const useUpdateCompanyNotificationPreferences = (companyId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (enabledCategories) =>
      NotificationCenterApi.updateCompanyPreferences(
        companyId,
        enabledCategories,
      ),
    onSuccess: () => {
      toast.success("Company notification settings updated");
      qc.invalidateQueries({ queryKey: NOTIF_KEYS.companyPrefs(companyId) });
      qc.invalidateQueries({ queryKey: NOTIF_KEYS.userPrefs(companyId) });
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message || "Failed to update company settings",
      );
    },
  });
};
