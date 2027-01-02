import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { systemLimitsApi } from "./systemLimits.api";
import toast from "react-hot-toast";

export const QUERY_KEYS = {
  limits: (id) => ["systemLimits", id],
  defaults: ["systemLimits", "defaults"],
};

// Hook to fetch limits for a company or "global"
export const useGetLimits = (companyId, options = {}) => {
  return useQuery({
    queryKey: QUERY_KEYS.limits(companyId || "global"),
    queryFn: () => systemLimitsApi.getLimits(companyId),
    select: (res) =>
      Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
            ? res
            : [],
    ...options,
  });
};

// Hook to fetch global read-only default templates
export const useGetDefaultLimits = (options = {}) => {
  return useQuery({
    queryKey: QUERY_KEYS.defaults,
    queryFn: () => systemLimitsApi.getDefaultLimits(),
    select: (res) =>
      Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
            ? res
            : [],
    ...options,
  });
};

// Hook to set/update a single limit
export const useSetLimit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => systemLimitsApi.setLimit(data),
    onSuccess: (res, variables) => {
      toast.success("System limit updated successfully!");
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.limits(variables.company_id || "global"),
      });
      if (!variables.company_id || variables.company_id === "global") {
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.defaults });
      }
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update limit");
    },
  });
};

// Hook to bulk set/update limits for a company
export const useBulkSetLimits = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => systemLimitsApi.bulkSetLimits(payload),
    onSuccess: (res, variables) => {
      toast.success("Company limits updated successfully!");
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.limits(variables.company_id),
      });
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to bulk-update limits",
      );
    },
  });
};

// Hook to reconcile cached current_value against live DB counts
export const useReconcileLimits = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ companyId, provisionMissing = false }) =>
      systemLimitsApi.reconcileLimits(companyId, provisionMissing),
    onSuccess: (res, variables) => {
      toast.success("Company usage counts reconciled with live database!");
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.limits(variables.companyId),
      });
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to reconcile company counts",
      );
    },
  });
};
