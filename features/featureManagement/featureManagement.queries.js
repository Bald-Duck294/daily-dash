import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import FeatureManagementApi from "./featureManagement.api";
import toast from "react-hot-toast";

export const FEATURE_MANAGEMENT_KEYS = {
  all: ["featureManagement"],
  companies: () => [...FEATURE_MANAGEMENT_KEYS.all, "companies"],
  company: (id) => [...FEATURE_MANAGEMENT_KEYS.all, "company", String(id)],
};

/**
 * Super Admin: Fetch all companies and their enabled features
 */
export const useCompaniesFeatures = (enabled = true) => {
  return useQuery({
    queryKey: FEATURE_MANAGEMENT_KEYS.companies(),
    queryFn: () => FeatureManagementApi.getAllCompaniesFeatures(),
    enabled: Boolean(enabled),
    staleTime: 1000 * 60 * 2, // 2 mins
  });
};

const FEATURE_SESSION_PREFIX = "saafai_company_features_";

const readSessionFeatures = (companyId) => {
  if (typeof window === "undefined" || !companyId) return undefined;
  try {
    const raw = window.sessionStorage.getItem(`${FEATURE_SESSION_PREFIX}${companyId}`);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
};

const writeSessionFeatures = (companyId, data) => {
  if (typeof window === "undefined" || !companyId || !data) return;
  try {
    window.sessionStorage.setItem(`${FEATURE_SESSION_PREFIX}${companyId}`, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
};

/**
 * Fetch feature configuration for a single company
 */
export const useCompanyFeatures = (companyId, enabled = true) => {
  return useQuery({
    queryKey: FEATURE_MANAGEMENT_KEYS.company(companyId),
    queryFn: async () => {
      const data = await FeatureManagementApi.getCompanyFeatures(companyId);
      writeSessionFeatures(companyId, data);
      return data;
    },
    initialData: () => readSessionFeatures(companyId),
    initialDataUpdatedAt: 0,
    enabled: Boolean(enabled && companyId),
    staleTime: 1000 * 60 * 5, // 5 mins
  });
};

/**
 * Super Admin: Mutation to toggle a feature
 */
export const useToggleCompanyFeature = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ companyId, featureKey, isActive, threshold, config }) =>
      FeatureManagementApi.toggleCompanyFeature(companyId, featureKey, isActive, threshold, config),
    onSuccess: (data, variables) => {
      // Invalidate list & specific company queries
      queryClient.invalidateQueries({ queryKey: FEATURE_MANAGEMENT_KEYS.companies() });
      queryClient.invalidateQueries({
        queryKey: FEATURE_MANAGEMENT_KEYS.company(variables.companyId),
      });

      // Also invalidate SLA company status query if sla_rules / sla_penalty was toggled
      if (variables.featureKey === "sla_rules" || variables.featureKey === "sla_penalty") {
        queryClient.invalidateQueries({ queryKey: ["slaPenalty", "companyStatus"] });
      }

      const label =
        variables.label ||
        variables.featureKey.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

      toast.success(
        variables.threshold !== undefined && variables.isActive
          ? `${label} set to ${variables.threshold} and enabled!`
          : `${label} ${variables.isActive ? "enabled" : "disabled"}`
      );
    },
    onError: (error) => {
      const msg = error?.response?.data?.message || error.message || "Failed to update feature";
      toast.error(msg);
    },
  });
};
