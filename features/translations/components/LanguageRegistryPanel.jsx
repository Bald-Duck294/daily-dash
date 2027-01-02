"use client";

import React, { useState } from "react";
import { Globe, Plus, Save, ChevronDown, ChevronUp, Check } from "lucide-react";
import { useUpdateAdminLanguages } from "../translations.queries";

export default function LanguageRegistryPanel({
  defaultLanguage = "en",
  languages = [],
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftDefault, setDraftDefault] = useState(defaultLanguage);
  const [draftLanguages, setDraftLanguages] = useState(languages);
  const [prevPropsKey, setPrevPropsKey] = useState(
    JSON.stringify({ defaultLanguage, languages }),
  );

  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newNativeName, setNewNativeName] = useState("");
  const [newDirection, setNewDirection] = useState("ltr");
  const [formError, setFormError] = useState("");

  const currentPropsKey = JSON.stringify({ defaultLanguage, languages });
  if (currentPropsKey !== prevPropsKey) {
    setPrevPropsKey(currentPropsKey);
    setDraftDefault(defaultLanguage);
    setDraftLanguages(languages);
  }

  const { mutate: updateLanguages, isPending } = useUpdateAdminLanguages();

  const handleToggleActive = (code) => {
    if (code === draftDefault) return;
    setDraftLanguages((prev) =>
      prev.map((l) => (l.code === code ? { ...l, is_active: !l.is_active } : l)),
    );
  };

  const handleAddLanguage = (e) => {
    e.preventDefault();
    setFormError("");
    const code = newCode.trim().toLowerCase();
    const name = newName.trim();
    const native_name = newNativeName.trim();

    if (!/^[a-zA-Z0-9_-]{1,16}$/.test(code)) {
      setFormError("Code must be 1–16 alphanumeric, underscore, or hyphen characters.");
      return;
    }
    if (!name || !native_name) {
      setFormError("Name and native name are required.");
      return;
    }
    if (draftLanguages.some((l) => l.code === code)) {
      setFormError(`Language "${code}" already exists.`);
      return;
    }

    setDraftLanguages((prev) => [
      ...prev,
      {
        code,
        name,
        native_name,
        direction: newDirection,
        is_active: true,
      },
    ]);
    setNewCode("");
    setNewName("");
    setNewNativeName("");
    setNewDirection("ltr");
  };

  const handleSave = () => {
    updateLanguages({
      default_language: draftDefault,
      languages: draftLanguages,
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden mb-6">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Global Language Registry
            </h2>
            <p className="text-xs text-slate-500">
              Super Admin &bull; {draftLanguages.filter((l) => l.is_active).length} active languages &bull; Default:{" "}
              <span className="font-semibold text-slate-700">{draftDefault}</span>
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-slate-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-400" />
        )}
      </button>

      {isOpen && (
        <div className="px-6 pb-6 pt-2 border-t border-slate-100 space-y-5">
          {/* Existing Languages Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Native Name</th>
                  <th className="px-4 py-3">Direction</th>
                  <th className="px-4 py-3">Default</th>
                  <th className="px-4 py-3 text-right">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {draftLanguages.map((lang) => {
                  const isDefault = lang.code === draftDefault;
                  return (
                    <tr key={lang.code} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono font-bold text-slate-800">
                        {lang.code}
                      </td>
                      <td className="px-4 py-3 text-slate-700 font-medium">
                        {lang.name}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {lang.native_name}
                      </td>
                      <td className="px-4 py-3 uppercase text-xs font-semibold text-slate-500">
                        {lang.direction}
                      </td>
                      <td className="px-4 py-3">
                        {isDefault ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                            <Check className="w-3 h-3" /> Default
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!lang.is_active}
                            onClick={() => setDraftDefault(lang.code)}
                            className="text-xs font-semibold text-slate-500 hover:text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Set Default
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <input
                          type="checkbox"
                          checked={Boolean(lang.is_active)}
                          disabled={isDefault}
                          onChange={() => handleToggleActive(lang.code)}
                          title={
                            isDefault
                              ? "Cannot disable the default language"
                              : "Toggle active"
                          }
                          className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Add Language Inline Form */}
          <form
            onSubmit={handleAddLanguage}
            className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
          >
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Add New Language
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <input
                type="text"
                placeholder="Code (e.g. ta)"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:border-blue-500 outline-none"
              />
              <input
                type="text"
                placeholder="Name (e.g. Tamil)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:border-blue-500 outline-none"
              />
              <input
                type="text"
                placeholder="Native (e.g. தமிழ்)"
                value={newNativeName}
                onChange={(e) => setNewNativeName(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:border-blue-500 outline-none"
              />
              <select
                value={newDirection}
                onChange={(e) => setNewDirection(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:border-blue-500 outline-none"
              >
                <option value="ltr">LTR</option>
                <option value="rtl">RTL</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            {formError && (
              <p className="text-xs font-semibold text-rose-600">{formError}</p>
            )}
          </form>

          {/* Explicit Save Button */}
          <div className="flex justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isPending ? "Saving..." : "Save Language Settings"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
