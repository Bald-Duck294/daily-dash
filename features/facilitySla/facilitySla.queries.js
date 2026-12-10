import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FacilitySlaApi } from "./facilitySla.api";

export const useFacilitySlaContracts = (companyId) =>
  useQuery({
    queryKey: ["facilitySlaContracts", companyId],
    queryFn: async () => {
      const res = await FacilitySlaApi.getContracts(companyId);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    enabled: !!companyId && companyId !== "null",
    staleTime: 30 * 1000,
  });

export const useShadowBill = (params) =>
  useQuery({
    queryKey: ["facilityShadowBill", params],
    queryFn: async () => {
      const res = await FacilitySlaApi.getShadowBill(params);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    enabled: !!params?.companyId && params.companyId !== "null",
    staleTime: 15 * 1000,
  });

export const useFacilityExclusions = (params) =>
  useQuery({
    queryKey: ["facilityExclusions", params],
    queryFn: async () => {
      const res = await FacilitySlaApi.getExclusions(params);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    enabled: !!params?.companyId && params.companyId !== "null",
    staleTime: 30 * 1000,
  });

export const useSaveFacilityContract = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const res = await FacilitySlaApi.saveContract(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["facilitySlaContracts"] });
      qc.invalidateQueries({ queryKey: ["facilityShadowBill"] });
    },
  });
};

export const useCalibrateBudgets = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ contractId, payload }) => {
      const res = await FacilitySlaApi.calibrateBudgets(contractId, payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["facilitySlaContracts"] });
      qc.invalidateQueries({ queryKey: ["facilityShadowBill"] });
    },
  });
};

export const useCreateExclusion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const res = await FacilitySlaApi.createExclusion(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["facilityExclusions"] });
      qc.invalidateQueries({ queryKey: ["facilityShadowBill"] });
    },
  });
};

export const useDeleteExclusion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, companyId }) => {
      const res = await FacilitySlaApi.deleteExclusion(id, companyId);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["facilityExclusions"] });
      qc.invalidateQueries({ queryKey: ["facilityShadowBill"] });
    },
  });
};

export const useFinalizeFacilityBill = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const res = await FacilitySlaApi.finalizeBill(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["facilityShadowBill"] });
      qc.invalidateQueries({ queryKey: ["facilityBills"] });
    },
  });
};

export const useFacilityBills = (params) =>
  useQuery({
    queryKey: ["facilityBills", params],
    queryFn: async () => {
      const res = await FacilitySlaApi.getBills(params);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    enabled: !!params?.companyId && params.companyId !== "null",
    staleTime: 15 * 1000,
  });

export const useFacilityDisputes = (params) =>
  useQuery({
    queryKey: ["facilityDisputes", params],
    queryFn: async () => {
      const res = await FacilitySlaApi.getDisputes(params);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    enabled: !!params?.companyId && params.companyId !== "null",
    staleTime: 15 * 1000,
  });

export const useCreateFacilityDispute = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ billId, payload }) => {
      const res = await FacilitySlaApi.createDispute(billId, payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["facilityBills"] });
      qc.invalidateQueries({ queryKey: ["facilityDisputes"] });
    },
  });
};

export const useResolveFacilityDispute = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ disputeId, payload }) => {
      const res = await FacilitySlaApi.resolveDispute(disputeId, payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["facilityBills"] });
      qc.invalidateQueries({ queryKey: ["facilityDisputes"] });
      qc.invalidateQueries({ queryKey: ["facilityShadowBill"] });
      qc.invalidateQueries({ queryKey: ["facilityExclusions"] });
    },
  });
};

export const useWithdrawFacilityDispute = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ disputeId, companyId }) => {
      const res = await FacilitySlaApi.withdrawDispute(disputeId, companyId);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["facilityBills"] });
      qc.invalidateQueries({ queryKey: ["facilityDisputes"] });
    },
  });
};
