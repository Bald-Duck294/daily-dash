import axiosInstance from "@/shared/api/axios.instance";

export const NotificationCenterApi = {
  getNotifications: async ({ unreadOnly = false, bellOnly = false, page = 1, limit = 20 } = {}) => {
    const res = await axiosInstance.get("/notifications", {
      params: { unreadOnly, bellOnly, page, limit },
    });
    return res.data;
  },

  getUnreadCount: async () => {
    const res = await axiosInstance.get("/notifications/unread-count");
    return res.data?.unreadCount ?? 0;
  },

  markAsRead: async (id) => {
    const res = await axiosInstance.post(`/notifications/${id}/read`);
    return res.data?.unreadCount ?? 0;
  },

  markAllAsRead: async () => {
    const res = await axiosInstance.post("/notifications/read-all");
    return res.data?.unreadCount ?? 0;
  },

  clearNotification: async (id) => {
    const res = await axiosInstance.delete(`/notifications/${id}`);
    return res.data?.unreadCount ?? 0;
  },

  clearAllNotifications: async () => {
    const res = await axiosInstance.delete("/notifications/clear");
    return res.data?.unreadCount ?? 0;
  },

  getUserPreferences: async (companyId) => {
    const res = await axiosInstance.get("/notifications/preferences", {
      params: companyId ? { companyId } : undefined,
    });
    return res.data?.data;
  },

  updateUserPreferences: async ({ companyId, push_enabled, email_enabled, preferences }) => {
    const res = await axiosInstance.put("/notifications/preferences", {
      company_id: companyId || undefined,
      push_enabled,
      email_enabled,
      preferences,
    });
    return res.data?.data;
  },

  getCompanyPreferences: async (companyId) => {
    const res = await axiosInstance.get(`/notifications/company-preferences/${companyId}`);
    return res.data?.data;
  },

  updateCompanyPreferences: async (companyId, payload) => {
    const body =
      payload && ("enabled_categories" in payload || "rule_configs" in payload)
        ? payload
        : { enabled_categories: payload };
    const res = await axiosInstance.put(
      `/notifications/company-preferences/${companyId}`,
      body,
    );
    return res.data?.data;
  },
};

export default NotificationCenterApi;
