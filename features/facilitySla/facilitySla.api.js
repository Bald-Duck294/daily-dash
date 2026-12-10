import axiosInstance from "@/shared/api/axios.instance";

export const FacilitySlaApi = {
  getContracts: async (companyId) => {
    try {
      const response = await axiosInstance.get(
        `/facility-sla/contracts?company_id=${companyId}`,
      );
      return { success: true, data: response.data?.data || [] };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to fetch SLA contracts",
      };
    }
  },

  saveContract: async (payload) => {
    try {
      const response = await axiosInstance.post(
        "/facility-sla/contracts",
        payload,
      );
      return { success: true, data: response.data?.data };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to save SLA contract",
      };
    }
  },

  calibrateBudgets: async (contractId, payload) => {
    try {
      const response = await axiosInstance.post(
        `/facility-sla/contracts/${contractId}/calibrate-budgets`,
        payload,
      );
      return { success: true, data: response.data?.data };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to calibrate budgets",
      };
    }
  },

  getShadowBill: async (params = {}) => {
    try {
      const qs = new URLSearchParams();
      if (params.companyId) qs.append("company_id", params.companyId);
      if (params.facilityCompanyId)
        qs.append("facility_company_id", params.facilityCompanyId);
      if (params.contractId) qs.append("contract_id", params.contractId);
      if (params.start) qs.append("start", params.start);
      if (params.end) qs.append("end", params.end);
      if (params.shadowMode !== undefined && params.shadowMode !== null) {
        qs.append("shadow_mode", String(params.shadowMode));
      }

      const response = await axiosInstance.get(
        `/facility-sla/shadow-bill?${qs.toString()}`,
      );
      return { success: true, data: response.data?.data };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to compute shadow bill",
      };
    }
  },

  downloadShadowBillPdf: async (params = {}) => {
    try {
      const qs = new URLSearchParams();
      if (params.companyId) qs.append("company_id", params.companyId);
      if (params.facilityCompanyId)
        qs.append("facility_company_id", params.facilityCompanyId);
      if (params.contractId) qs.append("contract_id", params.contractId);
      if (params.start) qs.append("start", params.start);
      if (params.end) qs.append("end", params.end);
      if (params.shadowMode !== undefined && params.shadowMode !== null) {
        qs.append("shadow_mode", String(params.shadowMode));
      }

      const response = await axiosInstance.get(
        `/facility-sla/shadow-bill/pdf?${qs.toString()}`,
        { responseType: "blob" },
      );
      return { success: true, blob: response.data };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to download Shadow Bill PDF",
      };
    }
  },

  finalizeBill: async (payload) => {
    try {
      const response = await axiosInstance.post(
        "/facility-sla/bills/finalize",
        payload,
      );
      return { success: true, data: response.data?.data };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to finalize monthly bill",
      };
    }
  },

  getExclusions: async (params = {}) => {
    try {
      const qs = new URLSearchParams();
      if (params.companyId) qs.append("company_id", params.companyId);
      if (params.start) qs.append("start_date", params.start);
      if (params.end) qs.append("end_date", params.end);
      if (params.locationId) qs.append("location_id", params.locationId);

      const response = await axiosInstance.get(
        `/facility-sla/exclusions?${qs.toString()}`,
      );
      return { success: true, data: response.data?.data || [] };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to fetch exclusion days",
      };
    }
  },

  createExclusion: async (payload) => {
    try {
      const response = await axiosInstance.post(
        "/facility-sla/exclusions",
        payload,
      );
      return { success: true, data: response.data?.data || [] };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to save exclusion day",
      };
    }
  },

  deleteExclusion: async (id, companyId) => {
    try {
      const response = await axiosInstance.delete(
        `/facility-sla/exclusions/${id}?company_id=${companyId}`,
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to delete exclusion day",
      };
    }
  },

  getBills: async (params = {}) => {
    try {
      const qs = new URLSearchParams();
      if (params.companyId) qs.append("company_id", params.companyId);
      if (params.facilityCompanyId)
        qs.append("facility_company_id", params.facilityCompanyId);

      const response = await axiosInstance.get(
        `/facility-sla/bills?${qs.toString()}`,
      );
      return { success: true, data: response.data?.data || [] };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to fetch finalized bills",
      };
    }
  },

  getDisputes: async (params = {}) => {
    try {
      const qs = new URLSearchParams();
      if (params.companyId) qs.append("company_id", params.companyId);
      if (params.facilityCompanyId)
        qs.append("facility_company_id", params.facilityCompanyId);
      if (params.billId) qs.append("bill_id", params.billId);
      if (params.status) qs.append("status", params.status);

      const response = await axiosInstance.get(
        `/facility-sla/disputes?${qs.toString()}`,
      );
      return { success: true, data: response.data?.data || [] };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to fetch disputes",
      };
    }
  },

  createDispute: async (billId, payload) => {
    try {
      const response = await axiosInstance.post(
        `/facility-sla/bills/${billId}/disputes`,
        payload,
      );
      return { success: true, data: response.data?.data };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to submit dispute",
      };
    }
  },

  resolveDispute: async (disputeId, payload) => {
    try {
      const response = await axiosInstance.patch(
        `/facility-sla/disputes/${disputeId}/resolve`,
        payload,
      );
      return { success: true, data: response.data?.data };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to resolve dispute",
      };
    }
  },

  withdrawDispute: async (disputeId, companyId) => {
    try {
      const response = await axiosInstance.patch(
        `/facility-sla/disputes/${disputeId}/withdraw`,
        { company_id: companyId },
      );
      return { success: true, data: response.data?.data };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to withdraw dispute",
      };
    }
  },
};
