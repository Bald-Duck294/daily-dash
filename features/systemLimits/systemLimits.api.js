import axiosInstance from "../../shared/api/axios.instance";

export const systemLimitsApi = {
  // Fetch limits (optional companyId; axiosInstance baseURL already ends with /api)
  getLimits: async (companyId = null) => {
    const params = {};
    if (companyId && companyId !== "global") {
      params.company_id = companyId;
    }
    const response = await axiosInstance.get("/limits", { params });
    return response.data;
  },

  // Fetch global read-only default templates
  getDefaultLimits: async () => {
    const response = await axiosInstance.get("/limits/defaults");
    return response.data;
  },

  // Set or update a single limit (Super Admin only)
  setLimit: async (data) => {
    const response = await axiosInstance.post("/limits/set", data);
    return response.data;
  },

  // Bulk set/update limits for a company (Super Admin only)
  bulkSetLimits: async (payload) => {
    const response = await axiosInstance.post("/limits/bulk-set", payload);
    return response.data;
  },

  // Reconcile cached current_value against live DB counts (Super Admin only)
  reconcileLimits: async (companyId, provisionMissing = false) => {
    const response = await axiosInstance.post(
      `/limits/reconcile/${companyId}`,
      { provisionMissing },
    );
    return response.data;
  },
};
