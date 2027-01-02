"use client";

import React, { useState } from "react";
import { Upload, X, AlertTriangle, FileJson } from "lucide-react";
import {
  flattenTranslations,
  validateJsonObject,
} from "../utils/translationJson";
import { useUploadTranslationBundle } from "../translations.queries";

export default function UploadJsonModal({
  isOpen,
  onClose,
  companyId,
  companyLabel,
  lang,
  ns,
}) {
  const [fileName, setFileName] = useState("");
  const [parsedJson, setParsedJson] = useState(null);
  const [keyCount, setKeyCount] = useState(0);
  const [parseError, setParseError] = useState("");
  const [mode, setMode] = useState("merge");
  const [confirmReplace, setConfirmReplace] = useState(false);

  const { mutate: uploadBundle, isPending } = useUploadTranslationBundle();

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setParseError("");
    setParsedJson(null);
    setKeyCount(0);
    if (!file) {
      setFileName("");
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(String(event.target?.result || ""));
        if (!validateJsonObject(json)) {
          setParseError(
            "Invalid JSON structure: root must be a plain JSON object.",
          );
          return;
        }
        const flat = flattenTranslations(json);
        setParsedJson(json);
        setKeyCount(Object.keys(flat).length);
      } catch (err) {
        setParseError(`JSON syntax error: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = () => {
    if (!parsedJson) return;
    if (mode === "replace" && !confirmReplace) return;

    uploadBundle(
      {
        language_code: lang,
        namespace: ns,
        company_id: String(companyId ?? "0"),
        mode,
        translations_json: parsedJson,
      },
      {
        onSuccess: () => {
          setFileName("");
          setParsedJson(null);
          setKeyCount(0);
          setMode("merge");
          setConfirmReplace(false);
          onClose();
        },
      },
    );
  };

  const canUpload =
    Boolean(parsedJson) &&
    !parseError &&
    !isPending &&
    (mode === "merge" || confirmReplace);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileJson className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">
              Upload Translation JSON
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Target Context */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
            <span>
              Scope: <strong className="text-slate-900">{companyLabel}</strong>
            </span>
            <span>
              Language: <strong className="text-slate-900">{lang}</strong>
            </span>
            <span>
              Namespace: <strong className="text-slate-900">{ns}</strong>
            </span>
          </div>

          {/* File Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Select `.json` File
            </label>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 border border-slate-300 rounded-xl p-1.5"
            />
            {fileName && !parseError && parsedJson && (
              <p className="mt-2 text-xs font-semibold text-emerald-700">
                Ready: {fileName} ({keyCount} keys detected)
              </p>
            )}
            {parseError && (
              <p className="mt-2 text-xs font-semibold text-rose-600">
                {parseError}
              </p>
            )}
          </div>

          {/* Mode Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Upload Mode
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setMode("merge");
                  setConfirmReplace(false);
                }}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  mode === "merge"
                    ? "border-blue-600 bg-blue-50/70"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="text-xs font-bold text-slate-900">
                  Merge (Safe)
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Adds/updates keys while keeping existing keys.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMode("replace")}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  mode === "replace"
                    ? "border-rose-600 bg-rose-50/70"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="text-xs font-bold text-slate-900">
                  Replace (Overwrite)
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Overwrites the entire namespace bundle.
                </div>
              </button>
            </div>
          </div>

          {/* Replace Warning */}
          {mode === "replace" && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-start gap-2 text-xs text-rose-800 font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>
                  Warning: Replace mode will remove all existing keys in this
                  namespace that are not present in the uploaded file.
                </span>
              </div>
              <label className="flex items-center gap-2 text-xs text-rose-900 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmReplace}
                  onChange={(e) => setConfirmReplace(e.target.checked)}
                  className="rounded border-rose-300 text-rose-600 focus:ring-rose-500"
                />
                I understand and want to overwrite the entire namespace.
              </label>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canUpload}
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload className="w-4 h-4" />
            {isPending ? "Uploading..." : "Upload Bundle"}
          </button>
        </div>
      </div>
    </div>
  );
}
