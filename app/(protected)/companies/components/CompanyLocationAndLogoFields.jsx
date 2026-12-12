"use client";

import { useState } from "react";
import { MapPin, Upload, X, Image as ImageIcon } from "lucide-react";
import GoogleMapPicker from "@/app/(protected)/washrooms/add-location/components/GoogleMapPicker";

export default function CompanyLocationAndLogoFields({
  address,
  setAddress,
  latitude,
  setLatitude,
  longitude,
  setLongitude,
  existingLogoUrl,
  setExistingLogoUrl,
  logoFile,
  setLogoFile,
}) {
  const [logoPreview, setLogoPreview] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
    if (setExistingLogoUrl) setExistingLogoUrl("");
  };

  const handleMapSelect = async (lat, lng) => {
    setLatitude(String(lat));
    setLongitude(String(lng));

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) return;

    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`,
      );
      const data = await res.json();
      if (data.status === "OK" && data.results?.[0]?.formatted_address) {
        setAddress(data.results[0].formatted_address);
      }
    } catch {
      // Ignore reverse-geocode errors; lat/lng are still updated
    }
  };

  const activePreview = logoPreview || existingLogoUrl || null;
  const parsedLat = latitude !== "" && latitude !== null ? Number(latitude) : null;
  const parsedLng = longitude !== "" && longitude !== null ? Number(longitude) : null;

  return (
    <div className="space-y-6">
      {/* Brand Logo Upload */}
      <div>
        <label className="mb-2 block text-sm font-medium text-[var(--sidebar-muted)]">
          Brand Logo (Optional)
        </label>
        <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl border border-[var(--sidebar-border)] bg-slate-50/50 dark:bg-slate-800/30">
          {activePreview ? (
            <div className="relative h-16 w-16 rounded-xl overflow-hidden border border-[var(--sidebar-border)] bg-white flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activePreview}
                alt="Organization logo preview"
                className="h-full w-full object-contain p-1"
              />
              <button
                type="button"
                onClick={handleRemoveLogo}
                className="absolute top-0.5 right-0.5 h-5 w-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow hover:bg-rose-700"
                title="Remove logo"
              >
                <X size={12} />
              </button>
            </div>
          ) : (
            <div className="h-16 w-16 rounded-xl border border-dashed border-[var(--sidebar-border)] flex items-center justify-center text-[var(--sidebar-muted)] shrink-0">
              <ImageIcon size={22} />
            </div>
          )}

          <div className="flex-1 min-w-[200px] space-y-1.5">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--sidebar-border)] bg-[var(--background)] text-xs font-semibold text-[var(--foreground)] cursor-pointer hover:bg-[var(--sidebar-hover)] transition-colors">
              <Upload size={14} />
              <span>{activePreview ? "Change Brand Logo" : "Upload Brand Logo"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            <p className="text-xs text-[var(--sidebar-muted)]">
              {logoFile ? logoFile.name : "PNG, JPG, or WEBP (max 10MB)."}
            </p>
          </div>
        </div>
      </div>

      {/* Location Map Picker & Address */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-indigo-600" />
          <label className="text-sm font-medium text-[var(--sidebar-muted)]">
            Organization Location (Pin on Map)
          </label>
        </div>

        <div className="rounded-xl overflow-hidden border border-[var(--sidebar-border)] p-3 bg-slate-50/40 dark:bg-slate-800/20">
          <GoogleMapPicker
            lat={Number.isFinite(parsedLat) ? parsedLat : null}
            lng={Number.isFinite(parsedLng) ? parsedLng : null}
            onSelect={handleMapSelect}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--sidebar-muted)]">
            Address
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Select on map or enter organization address"
            className="w-full rounded-lg border border-[var(--sidebar-border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-[var(--sidebar-muted)]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--sidebar-muted)]">
              Latitude
            </label>
            <input
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="e.g. 21.1458"
              className="w-full rounded-lg border border-[var(--sidebar-border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-[var(--sidebar-muted)]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--sidebar-muted)]">
              Longitude
            </label>
            <input
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="e.g. 79.0882"
              className="w-full rounded-lg border border-[var(--sidebar-border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-[var(--sidebar-muted)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
