import axiosInstance from "@/shared/api/axios.instance";

export const translationsApi = {
  // Public runtime active languages (safe for Company Admin)
  getRuntimeLanguages: async () => {
    const response = await axiosInstance.get("/i18n/languages");
    return response.data;
  },

  // Super Admin: full language registry (including inactive)
  getAdminLanguages: async () => {
    const response = await axiosInstance.get("/admin/i18n/languages");
    return response.data;
  },

  // Super Admin: update language registry
  updateAdminLanguages: async (payload) => {
    const response = await axiosInstance.put("/admin/i18n/languages", payload);
    return response.data;
  },

  // Fetch parsed JSON for editor table
  fetchBundleJson: async ({ companyId = "0", lang, ns = "mobile", type = "merged" }) => {
    const response = await axiosInstance.get("/admin/i18n/export", {
      params: { companyId, lang, ns, type },
    });
    return response.data;
  },

  // Trigger browser file download with Authorization header preserved
  downloadBundleJson: async ({ companyId = "0", lang, ns = "mobile", type = "merged" }) => {
    const response = await axiosInstance.get("/admin/i18n/export", {
      params: { companyId, lang, ns, type },
      responseType: "blob",
    });

    const blob = new Blob([response.data], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `i18n-${ns}-${lang}-company-${companyId}-${type}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },

  // Upload / merge / replace translation bundle
  uploadTranslationBundle: async (payload) => {
    const response = await axiosInstance.post("/admin/i18n/upload", payload);
    return response.data;
  },
};
