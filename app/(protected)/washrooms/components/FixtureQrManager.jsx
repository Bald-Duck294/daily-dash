"use client";

import React, { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { QrCode, Save, Sparkles, Printer, Download, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import {
  useUpdateLocationQrSettings,
  useDownloadLocationQRs,
} from "@/features/locations/locations.queries";

function expandUsageCategoryFixtures(usageCategory, locationIdentifier) {
  if (!usageCategory || typeof usageCategory !== "object" || Array.isArray(usageCategory)) {
    return [];
  }

  const fixtures = [];
  const pushFixtures = (sectionRaw, sectionLabel, entityRaw, entityLabel, countRaw) => {
    const count = parseInt(countRaw, 10);
    if (isNaN(count) || count <= 0) return;

    const sectionId = String(sectionRaw || "").trim().toLowerCase();
    const entityId = String(entityRaw || "").trim().toLowerCase();
    if (!sectionId || !entityId) return;

    for (let index = 1; index <= count; index++) {
      const fixtureKey = `${sectionId}_${entityId}_${index}`;
      const defaultPayload = `SAAF:${locationIdentifier}:${sectionId}:${entityId}:${index}`;
      fixtures.push({
        fixtureKey,
        sectionId,
        sectionLabel: sectionLabel || sectionId.replace(/_/g, " ").toUpperCase(),
        entityId,
        entityLabel: entityLabel || entityId.replace(/_/g, " ").toUpperCase(),
        index,
        defaultPayload,
      });
    }
  };

  if (Array.isArray(usageCategory.categories)) {
    usageCategory.categories.forEach((cat) => {
      const sectionId = cat?.id || cat?.code || cat?.label;
      if (!sectionId || !Array.isArray(cat?.entities)) return;
      cat.entities.forEach((entity) => {
        const entityId = entity?.id || entity?.code || entity?.label;
        const count = entity?.count ?? entity?.value ?? entity?.defaultValue ?? 0;
        pushFixtures(sectionId, cat.label, entityId, entity.label, count);
      });
    });
  } else {
    Object.entries(usageCategory).forEach(([sectionKey, sectionVal]) => {
      if (
        !sectionVal ||
        typeof sectionVal !== "object" ||
        Array.isArray(sectionVal) ||
        ["type", "access_level", "open_area"].includes(sectionKey)
      ) {
        return;
      }
      Object.entries(sectionVal).forEach(([entityKey, entityVal]) => {
        if (entityKey.endsWith("_qr") || Array.isArray(entityVal)) return;
        const count =
          typeof entityVal === "object" && entityVal !== null
            ? entityVal.count ?? 0
            : entityVal;
        pushFixtures(sectionKey, null, entityKey, null, count);
      });
    });
  }

  return fixtures;
}

export default function FixtureQrManager({ location, canEdit = false, embedded = false }) {
  const locationIdentifier = location?.code || location?.id || "";

  const fixtures = useMemo(
    () => expandUsageCategoryFixtures(location?.usage_category, locationIdentifier),
    [location?.usage_category, locationIdentifier],
  );

  const [qrModeDraft, setQrModeDraft] = useState(null);
  const [qrMapDraft, setQrMapDraft] = useState(null);

  const qrMode = qrModeDraft ?? (location?.qr_photo_mode || "inherit");
  const qrMap =
    qrMapDraft ??
    (location?.qr_section_codes && typeof location.qr_section_codes === "object"
      ? location.qr_section_codes
      : {});

  const updateQrMutation = useUpdateLocationQrSettings();
  const downloadQrMutation = useDownloadLocationQRs();

  const handleSave = async (autoGenerate = false) => {
    if (!location) return;
    try {
      await updateQrMutation.mutateAsync({
        id: location.id,
        payload: {
          qr_photo_mode: qrMode,
          qr_section_codes: qrMap,
          auto_generate_fixtures: autoGenerate,
        },
      });
      setQrModeDraft(null);
      setQrMapDraft(null);
      toast.success(
        autoGenerate
          ? "Missing fixture QRs generated and saved!"
          : "Fixture QR settings saved!",
      );
    } catch (err) {
      toast.error(err.message || "Failed to save QR settings");
    }
  };

  if (!location) return null;

  if (fixtures.length === 0) {
    return (
      <div className="rounded-xl p-6 text-center border border-dashed" style={{ borderColor: "var(--washroom-border)" }}>
        <p className="text-sm font-medium text-[var(--washroom-title)]">No usage category fixtures configured for this washroom.</p>
        <p className="text-xs text-[var(--washroom-subtitle)] mt-1">
          Add fixture counts (WC, Urinals, Basin) in Edit Washroom to generate per-fixture QR codes, or configure QR verification mode below.
        </p>
        <div className="mt-4 flex justify-center items-center gap-3">
          <select
            value={qrMode}
            onChange={(e) => setQrModeDraft(e.target.value)}
            disabled={!canEdit}
            className="px-3 py-2 rounded-lg text-xs font-semibold outline-none"
            style={{
              background: "var(--washroom-input-bg)",
              color: "var(--washroom-text)",
              border: "1px solid var(--washroom-border)",
            }}
          >
            <option value="inherit">QR Mode: Inherit Company</option>
            <option value="enabled">QR Mode: Always Enabled</option>
            <option value="disabled">QR Mode: Disabled</option>
          </select>
          {canEdit && (
            <button
              type="button"
              onClick={() => handleSave(false)}
              disabled={updateQrMutation.isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
              style={{
                background: "var(--washroom-primary)",
                color: "var(--washroom-primary-text)",
              }}
            >
              <Save className="w-3.5 h-3.5" />
              Save QR Mode
            </button>
          )}
        </div>
      </div>
    );
  }

  const handleDownloadAllZip = () => {
    downloadQrMutation.mutate(
      {
        id: location.id,
        downloadType: "usage_category_only",
        name: location.name,
      },
      {
        onSuccess: () => toast.success("Fixture QR ZIP downloaded!"),
        onError: (err) => toast.error(err.message || "Failed to download QR ZIP"),
      },
    );
  };

  const handlePrintFixture = (fixture, value) => {
    const svgEl = document.getElementById(`fixture-qr-svg-${fixture.fixtureKey}`);
    if (!svgEl) return;
    const printWin = window.open("", "_blank", "width=420,height=520");
    if (!printWin) return;
    printWin.document.write(`
      <html>
        <head><title>${location.name} - ${fixture.fixtureKey}</title></head>
        <body style="font-family: Arial, sans-serif; text-align: center; padding: 32px;">
          <h2 style="margin-bottom: 6px;">${location.name}</h2>
          <p style="color: #475569; font-weight: bold; margin-bottom: 20px;">
            ${fixture.sectionLabel} — ${fixture.entityLabel} #${fixture.index}
          </p>
          <div>${svgEl.outerHTML}</div>
          <p style="font-family: monospace; font-size: 12px; color: #334155; margin-top: 16px;">${value}</p>
          <script>window.onload = () => { window.print(); window.close(); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <div
      className={embedded ? "w-full" : "rounded-lg mb-8 p-6"}
      style={
        embedded
          ? undefined
          : {
              background: "var(--washroom-surface)",
              border: "1px solid var(--washroom-border)",
              boxShadow: "var(--washroom-shadow)",
            }
      }
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2 text-[var(--washroom-title)]">
            <QrCode className="w-5 h-5 text-[var(--washroom-subtitle)]" />
            Per-Fixture QR Verification Stickers ({fixtures.length})
          </h3>
          <p className="text-xs text-[var(--washroom-subtitle)] mt-1">
            Each fixture has its own QR payload for cleaner photo verification. Leave custom input blank to use the default SAAF payload.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={qrMode}
            onChange={(e) => setQrModeDraft(e.target.value)}
            disabled={!canEdit}
            className="px-3 py-2 rounded-lg text-xs font-semibold outline-none"
            style={{
              background: "var(--washroom-input-bg)",
              color: "var(--washroom-text)",
              border: "1px solid var(--washroom-border)",
            }}
            title="QR Photo Verification Mode"
          >
            <option value="inherit">QR Mode: Inherit Company</option>
            <option value="enabled">QR Mode: Always Enabled</option>
            <option value="disabled">QR Mode: Disabled</option>
          </select>

          <button
            type="button"
            onClick={handleDownloadAllZip}
            disabled={downloadQrMutation.isPending}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-60"
            style={{
              borderColor: "var(--washroom-border)",
              color: "var(--washroom-text)",
            }}
          >
            {downloadQrMutation.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            Download All ZIP
          </button>

          {canEdit && (
            <>
              <button
                type="button"
                onClick={() => handleSave(true)}
                disabled={updateQrMutation.isPending}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-60"
                style={{
                  borderColor: "var(--washroom-border)",
                  color: "var(--washroom-text)",
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Auto-Fill Missing
              </button>

              <button
                type="button"
                onClick={() => handleSave(false)}
                disabled={updateQrMutation.isPending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                style={{
                  background: "var(--washroom-primary)",
                  color: "var(--washroom-primary-text)",
                }}
              >
                {updateQrMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                Save QR Settings
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {fixtures.map((fixture) => {
          const activeValue = qrMap[fixture.fixtureKey] || fixture.defaultPayload;
          return (
            <div
              key={fixture.fixtureKey}
              className="rounded-xl p-4 flex flex-col items-center gap-3"
              style={{
                background: "var(--washroom-input-bg)",
                border: "1px solid var(--washroom-border)",
              }}
            >
              <div className="w-full flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--washroom-title)]">
                    {fixture.sectionLabel} · {fixture.entityLabel} #{fixture.index}
                  </p>
                  <p className="text-[11px] font-mono text-[var(--washroom-subtitle)]">
                    {fixture.fixtureKey}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handlePrintFixture(fixture, activeValue)}
                  className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  title="Print QR Sticker"
                >
                  <Printer className="w-4 h-4 text-[var(--washroom-subtitle)]" />
                </button>
              </div>

              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <QRCodeSVG
                  id={`fixture-qr-svg-${fixture.fixtureKey}`}
                  value={activeValue}
                  size={128}
                  level="M"
                  includeMargin={false}
                />
              </div>

              <input
                type="text"
                value={qrMap[fixture.fixtureKey] ?? ""}
                onChange={(e) =>
                  setQrMapDraft((prev) => ({
                    ...(prev ?? qrMap),
                    [fixture.fixtureKey]: e.target.value,
                  }))
                }
                disabled={!canEdit}
                placeholder={fixture.defaultPayload}
                className="w-full px-2.5 py-1.5 rounded-lg text-[11px] font-mono outline-none"
                style={{
                  background: "var(--washroom-surface)",
                  color: "var(--washroom-text)",
                  border: "1px solid var(--washroom-border)",
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
