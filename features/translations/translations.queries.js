import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { translationsApi } from "./translations.api";

export const TRANSLATION_QUERY_KEYS = {
  runtimeLanguages: ["runtime-i18n-languages"],
  adminLanguages: ["admin-i18n-languages"],
  bundle: ({ companyId, lang, ns, type }) => [
    "admin-i18n-bundle",
    String(companyId ?? "0"),
    lang,
    ns,
    type,
  ],
};

export const useRuntimeLanguages = (enabled = true) => {
  return useQuery({
    queryKey: TRANSLATION_QUERY_KEYS.runtimeLanguages,
    queryFn: () => translationsApi.getRuntimeLanguages(),
    enabled,
    staleTime: 60 * 1000,
  });
};

export const useAdminLanguages = (enabled = true) => {
  return useQuery({
    queryKey: TRANSLATION_QUERY_KEYS.adminLanguages,
    queryFn: () => translationsApi.getAdminLanguages(),
    enabled,
    staleTime: 60 * 1000,
  });
};

export const useUpdateAdminLanguages = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => translationsApi.updateAdminLanguages(payload),
    onSuccess: () => {
      toast.success("Language settings updated successfully!");
      queryClient.invalidateQueries({
        queryKey: TRANSLATION_QUERY_KEYS.adminLanguages,
      });
      queryClient.invalidateQueries({
        queryKey: TRANSLATION_QUERY_KEYS.runtimeLanguages,
      });
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to update language settings",
      );
    },
  });
};

export const useTranslationBundle = ({
  companyId,
  lang,
  ns = "mobile",
  type = "merged",
  enabled = true,
}) => {
  return useQuery({
    queryKey: TRANSLATION_QUERY_KEYS.bundle({ companyId, lang, ns, type }),
    queryFn: () =>
      translationsApi.fetchBundleJson({ companyId, lang, ns, type }),
    enabled: Boolean(enabled && lang),
    staleTime: 30 * 1000,
  });
};

export const useUploadTranslationBundle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => translationsApi.uploadTranslationBundle(payload),
    onSuccess: () => {
      toast.success("Translation bundle saved successfully!");
      queryClient.invalidateQueries({
        queryKey: ["admin-i18n-bundle"],
      });
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to upload translation bundle",
      );
    },
  });
};
