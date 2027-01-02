"use client";

import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  Languages,
  Upload,
  Download,
  Search,
  Save,
  RotateCcw,
  Building2,
  FileJson,
} from "lucide-react";
import Loader from "@/components/ui/Loader";
import { useCompanies } from "@/features/companies/queries/companies.queries";
import { translationsApi } from "../translations.api";
import {
  useAdminLanguages,
  useRuntimeLanguages,
  useTranslationBundle,
  useUploadTranslationBundle,
} from "../translations.queries";
import {
  flattenTranslations,
  unflattenTranslations,
} from "../utils/translationJson";
import LanguageRegistryPanel from "./LanguageRegistryPanel";
import UploadJsonModal from "./UploadJsonModal";

const NAMESPACES = ["mobile", "common", "dashboard"];

export default function TranslationsDashboard() {
  const searchParams = useSearchParams();
  const { user } = useSelector((state) => state.auth) || {};
  const roleId = Number(user?.role_id);
  const isSuperAdmin = roleId === 1;

  const urlCompanyId = searchParams?.get("companyId");
  const initialCompany =
    isSuperAdmin && urlCompanyId && /^\d+$/.test(urlCompanyId)
      ? urlCompanyId
      : isSuperAdmin
        ? "0"
        : String(user?.company_id || "0");

  const [selectedCompanyId, setSelectedCompanyId] = useState(initialCompany);
  const [selectedLang, setSelectedLang] = useState("en");
  const [selectedNs, setSelectedNs] = useState("mobile");
  const [viewType, setViewType] = useState("merged");
  const [searchQuery, setSearchQuery] = useState("");
  const [dirtyMap, setDirtyMap] = useState({});
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const activeCompanyId = isSuperAdmin
    ? selectedCompanyId
    : String(user?.company_id || "0");
  const effectiveType = activeCompanyId === "0" ? "merged" : viewType;

  // Fetch companies list for Super Admin
  const { data: companiesResponse } = useCompanies(1, 100);
  const companies = useMemo(() => {
    if (!isSuperAdmin) return [];
    if (Array.isArray(companiesResponse?.data)) return companiesResponse.data;
    if (Array.isArray(companiesResponse)) return companiesResponse;
    return [];
  }, [isSuperAdmin, companiesResponse]);

  // Fetch languages based on role
  const { data: adminLangData, isLoading: loadingAdminLangs } =
    useAdminLanguages(isSuperAdmin);
  const { data: runtimeLangData, isLoading: loadingRuntimeLangs } =
    useRuntimeLanguages(!isSuperAdmin);

  const langSource = isSuperAdmin ? adminLangData : runtimeLangData;
  const languages = useMemo(
    () => (Array.isArray(langSource?.languages) ? langSource.languages : []),
    [langSource],
  );
  const defaultLanguage = langSource?.default_language || "en";

  const resolvedLang = useMemo(() => {
    if (languages.length === 0) return selectedLang;
    if (languages.some((l) => l.code === selectedLang)) return selectedLang;
    return defaultLanguage;
  }, [languages, selectedLang, defaultLanguage]);

  // Fetch bundle JSON
  const {
    data: bundleJson,
    isLoading: loadingBundle,
    isFetching: fetchingBundle,
  } = useTranslationBundle({
    companyId: activeCompanyId,
    lang: resolvedLang,
    ns: selectedNs,
    type: effectiveType,
    enabled: Boolean(resolvedLang),
  });

  const { mutate: uploadBundle, isPending: isSaving } =
    useUploadTranslationBundle();

  // Clear dirtyMap whenever scope/lang/ns/type changes
  const contextKey = `${activeCompanyId}:${resolvedLang}:${selectedNs}:${effectiveType}`;
  const [prevContextKey, setPrevContextKey] = useState(contextKey);
  if (contextKey !== prevContextKey) {
    setPrevContextKey(contextKey);
    setDirtyMap({});
  }

  const flatBundle = useMemo(
    () => flattenTranslations(bundleJson || {}),
    [bundleJson],
  );

  const mergedEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return Object.entries(flatBundle)
      .map(([key, origVal]) => ({
        key,
        origVal,
        currentVal: Object.prototype.hasOwnProperty.call(dirtyMap, key)
          ? dirtyMap[key]
          : origVal,
        isDirty: Object.prototype.hasOwnProperty.call(dirtyMap, key),
      }))
      .filter(
        ({ key, currentVal }) =>
          !q ||
          key.toLowerCase().includes(q) ||
          String(currentVal).toLowerCase().includes(q),
      );
  }, [flatBundle, dirtyMap, searchQuery]);

  const dirtyCount = Object.keys(dirtyMap).length;

  const handleValueChange = (key, origVal, nextVal) => {
    setDirtyMap((prev) => {
      if (nextVal === origVal) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return { ...prev, [key]: nextVal };
    });
  };

  const handleSaveDirty = () => {
    if (dirtyCount === 0) return;
    const nestedDiff = unflattenTranslations(dirtyMap);
    uploadBundle(
      {
        language_code: resolvedLang,
        namespace: selectedNs,
        company_id: activeCompanyId,
        mode: "merge",
        translations_json: nestedDiff,
      },
      {
        onSuccess: () => {
          setDirtyMap({});
        },
      },
    );
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await translationsApi.downloadBundleJson({
        companyId: activeCompanyId,
        lang: resolvedLang,
        ns: selectedNs,
        type: effectiveType,
      });
      toast.success("Translation JSON exported!");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to export translation JSON",
      );
    } finally {
      setIsExporting(false);
    }
  };

  const activeCompanyLabel =
    activeCompanyId === "0"
      ? "Global Base (0)"
      : companies.find((c) => c.id?.toString() === activeCompanyId)?.name ||
        `Company #${activeCompanyId}`;

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-100px)] p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3 tracking-tight">
              <Languages className="w-8 h-8 text-blue-600" />
              Translation Management
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 font-medium">
              {isSuperAdmin
                ? "Manage global language defaults and company-specific translation overrides"
                : "Customize translation overrides for your organization"}
            </p>
          </div>
        </div>

        {/* Super Admin Language Registry */}
        {isSuperAdmin && !loadingAdminLangs && (
          <LanguageRegistryPanel
            defaultLanguage={defaultLanguage}
            languages={languages}
          />
        )}

        {/* Top Filter & Action Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 mb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Scope Selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Target Scope
              </label>
              {isSuperAdmin ? (
                <select
                  value={activeCompanyId}
                  onChange={(e) => setSelectedCompanyId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:border-blue-500 outline-none"
                >
                  <option value="0">Global Base (Default)</option>
                  {companies.map((c) => (
                    <option key={c.id.toString()} value={c.id.toString()}>
                      {c.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Building2 className="w-4 h-4 text-slate-500" />
                  Company #{activeCompanyId}
                </div>
              )}
            </div>

            {/* Language Selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Language
              </label>
              <select
                value={resolvedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                disabled={loadingAdminLangs || loadingRuntimeLangs}
                className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:border-blue-500 outline-none disabled:bg-slate-100 disabled:text-slate-400"
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} ({l.native_name}) [{l.code}]
                  </option>
                ))}
              </select>
            </div>

            {/* Namespace Selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Namespace
              </label>
              <select
                value={selectedNs}
                onChange={(e) => setSelectedNs(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:border-blue-500 outline-none"
              >
                {NAMESPACES.map((ns) => (
                  <option key={ns} value={ns}>
                    {ns}
                  </option>
                ))}
              </select>
            </div>

            {/* Actions */}
            <div className="flex items-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsUploadOpen(true)}
                className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Upload className="w-4 h-4" /> Upload JSON
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={handleExport}
                className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                {isExporting ? "Exporting..." : "Export JSON"}
              </button>
            </div>
          </div>

          {/* Search & View Toggle Row */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by key (e.g. MENU.DASHBOARD) or translation text..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-blue-500 outline-none"
              />
            </div>

            {activeCompanyId !== "0" && (
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setViewType("merged")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    viewType === "merged"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Merged (Effective)
                </button>
                <button
                  type="button"
                  onClick={() => setViewType("raw")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    viewType === "raw"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Raw Overrides Only
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Unsaved Changes Bar */}
        {dirtyCount > 0 && (
          <div className="sticky top-4 z-30 mb-4 bg-slate-900 text-white rounded-2xl px-5 py-3.5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm font-semibold">
              {dirtyCount} unsaved {dirtyCount === 1 ? "change" : "changes"} in{" "}
              <span className="font-mono text-blue-300">
                {resolvedLang}/{selectedNs}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setDirtyMap({})}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Discard
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveDirty}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {isSaving ? "Saving..." : `Save Changes (${dirtyCount})`}
              </button>
            </div>
          </div>
        )}

        {/* Key-Value Editor Table */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {loadingBundle || fetchingBundle ? (
            <div className="py-16 flex items-center justify-center">
              <Loader />
            </div>
          ) : Object.keys(flatBundle).length === 0 ? (
            <div className="py-16 px-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <FileJson className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                No translations found
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                This bundle ({activeCompanyLabel} &bull; {resolvedLang} &bull;{" "}
                {selectedNs}) currently has 0 keys. Upload a JSON file to get
                started.
              </p>
              <button
                type="button"
                onClick={() => setIsUploadOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
              >
                <Upload className="w-4 h-4" /> Upload JSON
              </button>
            </div>
          ) : mergedEntries.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 font-medium">
              No translation keys match &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
                  <tr>
                    <th className="px-5 py-3.5 w-2/5">Translation Key</th>
                    <th className="px-5 py-3.5">Value ({resolvedLang})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {mergedEntries.map(({ key, origVal, currentVal, isDirty }) => (
                    <tr
                      key={key}
                      className={isDirty ? "bg-amber-50/50" : "hover:bg-slate-50/60"}
                    >
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-700 align-middle break-all">
                        {key}
                      </td>
                      <td className="px-5 py-2.5">
                        <input
                          type="text"
                          value={currentVal}
                          onChange={(e) =>
                            handleValueChange(key, origVal, e.target.value)
                          }
                          className={`w-full px-3 py-2 rounded-lg border text-sm text-slate-900 outline-none transition-colors ${
                            isDirty
                              ? "border-amber-400 bg-white focus:border-blue-500"
                              : "border-slate-200 bg-white focus:border-blue-500"
                          }`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Upload JSON Modal */}
      <UploadJsonModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        companyId={activeCompanyId}
        companyLabel={activeCompanyLabel}
        lang={resolvedLang}
        ns={selectedNs}
      />
    </div>
  );
}
