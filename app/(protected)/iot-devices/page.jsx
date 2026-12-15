"use client";

import React, { useState } from "react";
import {
  Cpu,
  Plus,
  MapPin,
  Sliders,
  Activity,
  Wifi,
  AlertTriangle,
  X,
} from "lucide-react";
import { Toaster } from "react-hot-toast";
import { useCompanyId } from "@/providers/CompanyProvider";
import { useGetAllLocations } from "@/features/locations/locations.queries";
import {
  useIotDevices,
  useIotReadings,
  useRegisterIotDevice,
  useAssignIotDevice,
  useUpdateSensorThresholds,
} from "@/features/iotDevices/iotDevices.queries";

const CATEGORY_OPTIONS = [
  { value: "all", label: "All Categories" },
  { value: "odor", label: "Odor (NH3 / H2S)" },
  { value: "pir_footfall", label: "PIR Footfall" },
  { value: "water_level", label: "Water Level" },
  { value: "climate", label: "Climate (Temp / Humidity)" },
];

const SEVERITY_BADGE = {
  normal: "bg-emerald-100 text-emerald-800",
  warning: "bg-amber-100 text-amber-800",
  critical: "bg-rose-100 text-rose-800",
};

export default function IotDevicesPage() {
  const { companyId } = useCompanyId();
  const [activeTab, setActiveTab] = useState("devices");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [deviceFilter, setDeviceFilter] = useState("all");

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [assignTarget, setAssignTarget] = useState(null);
  const [thresholdTarget, setThresholdTarget] = useState(null);

  // Add Device Form
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newLocationId, setNewLocationId] = useState("");
  const [newSectionKey, setNewSectionKey] = useState("");

  // Assign Form
  const [assignLocId, setAssignLocId] = useState("");
  const [assignSection, setAssignSection] = useState("");

  // Threshold Form
  const [warnVal, setWarnVal] = useState("");
  const [critVal, setCritVal] = useState("");

  const { data: devices = [], isLoading: loadingDevices } = useIotDevices(companyId);
  const { data: locations = [] } = useGetAllLocations(companyId);
  const { data: readings = [], isLoading: loadingReadings } = useIotReadings({
    companyId,
    category: categoryFilter,
    deviceId: deviceFilter,
  });

  const registerMutation = useRegisterIotDevice(companyId);
  const assignMutation = useAssignIotDevice(companyId);
  const thresholdMutation = useUpdateSensorThresholds(companyId);

  const handleAddDevice = (e) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    registerMutation.mutate(
      {
        device_code: newCode.trim(),
        name: newName.trim() || newCode.trim(),
        location_id: newLocationId || null,
        section_key: newSectionKey || null,
      },
      {
        onSuccess: () => {
          setIsAddOpen(false);
          setNewCode("");
          setNewName("");
          setNewLocationId("");
          setNewSectionKey("");
        },
      },
    );
  };

  const handleAssignSubmit = (e) => {
    e.preventDefault();
    if (!assignTarget) return;
    assignMutation.mutate(
      {
        deviceId: assignTarget.id,
        locationId: assignLocId || null,
        sectionKey: assignSection || null,
      },
      { onSuccess: () => setAssignTarget(null) },
    );
  };

  const handleThresholdSubmit = (e) => {
    e.preventDefault();
    if (!thresholdTarget) return;
    thresholdMutation.mutate(
      {
        sensorId: thresholdTarget.id,
        warning_threshold: warnVal === "" ? null : Number(warnVal),
        critical_threshold: critVal === "" ? null : Number(critVal),
      },
      { onSuccess: () => setThresholdTarget(null) },
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-cyan-50/30 p-6 space-y-6">
      <Toaster position="top-center" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="h-6 w-6 text-indigo-600" />
            <h1 className="text-2xl font-bold text-slate-900">
              IoT Devices &amp; Multi-Sensor Telemetry
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Manage ESP32 controllers, washroom assignments, sensor thresholds (Odor, PIR, Water), and live readings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          Register Device
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("devices")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "devices"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Devices &amp; Sensors ({devices.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("readings")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "readings"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Live Sensor Telemetry
        </button>
      </div>

      {activeTab === "devices" ? (
        loadingDevices ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-48 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : devices.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Cpu className="h-10 w-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-800">No IoT Devices Registered</h3>
            <p className="text-sm text-slate-500 mt-1">
              Click <strong>Register Device</strong> to add an ESP32 controller and link it to a washroom.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {devices.map((dev) => {
              const activeAssign = dev.assignments?.[0];
              return (
                <div
                  key={dev.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">{dev.name}</h3>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {dev.device_code}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                          {activeAssign?.location?.name
                            ? `${activeAssign.location.name}${activeAssign.section_key ? ` (${activeAssign.section_key})` : ""}`
                            : "Unassigned"}
                        </span>
                        {dev.wifi_rssi !== null && dev.wifi_rssi !== undefined && (
                          <span className="inline-flex items-center gap-1">
                            <Wifi className="h-3.5 w-3.5 text-emerald-500" />
                            {dev.wifi_rssi} dBm
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setAssignTarget(dev);
                        setAssignLocId(activeAssign?.location_id || "");
                        setAssignSection(activeAssign?.section_key || "");
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {activeAssign ? "Reassign Washroom" : "Assign Washroom"}
                    </button>
                  </div>

                  {/* Attached Sensors */}
                  <div className="border-t border-slate-100 pt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Attached Sensors ({dev.sensors?.length || 0})
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(dev.sensors || []).map((sensor) => (
                        <div
                          key={sensor.id}
                          className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-800 truncate">
                              {sensor.label}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Warn: {sensor.warning_threshold ?? "–"} · Crit:{" "}
                              {sensor.critical_threshold ?? "–"} {sensor.unit || ""}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setThresholdTarget(sensor);
                              setWarnVal(sensor.warning_threshold ?? "");
                              setCritVal(sensor.critical_threshold ?? "");
                            }}
                            className="p-1.5 rounded-md text-slate-500 hover:text-indigo-600 hover:bg-white"
                            title="Edit Thresholds"
                          >
                            <Sliders className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="all">All Devices</option>
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.device_code})
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="text-left px-4 py-3">Time</th>
                    <th className="text-left px-3 py-3">Device</th>
                    <th className="text-left px-3 py-3">Washroom</th>
                    <th className="text-left px-3 py-3">Category</th>
                    <th className="text-left px-3 py-3">Sensor</th>
                    <th className="text-right px-3 py-3">Value</th>
                    <th className="text-left px-4 py-3">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loadingReadings ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                        Loading telemetry...
                      </td>
                    </tr>
                  ) : readings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                        <Activity className="h-6 w-6 mx-auto mb-1 text-slate-400" />
                        No sensor readings recorded yet.
                      </td>
                    </tr>
                  ) : (
                    readings.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/60">
                        <td className="px-4 py-2.5 text-xs text-slate-600">
                          {new Date(r.recorded_at).toLocaleString("en-IN")}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-slate-800">
                          {r.device?.device_code || "–"}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">
                          {r.location?.name || "Unassigned"}
                        </td>
                        <td className="px-3 py-2.5 text-xs uppercase font-medium text-slate-500">
                          {r.category}
                        </td>
                        <td className="px-3 py-2.5 text-slate-700">
                          {r.sensor?.label || r.metric_key}
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-slate-900">
                          {r.value} {r.unit || ""}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                              SEVERITY_BADGE[r.severity] || SEVERITY_BADGE.normal
                            }`}
                          >
                            {r.severity !== "normal" && (
                              <AlertTriangle className="h-3 w-3" />
                            )}
                            {r.severity}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Register Device Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleAddDevice}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Register IoT Device</h3>
              <button type="button" onClick={() => setIsAddOpen(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Device Code (ESP32 ID) *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. TOILET_MONITOR_01"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Display Name
              </label>
              <input
                type="text"
                placeholder="e.g. Kolara Gate Sensor Box"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Assign Washroom (Optional)
              </label>
              <select
                value={newLocationId}
                onChange={(e) => setNewLocationId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">Leave Unassigned</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Section (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. men / women / common"
                value={newSectionKey}
                onChange={(e) => setNewSectionKey(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={registerMutation.isPending}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {registerMutation.isPending ? "Saving..." : "Register Device"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assign Washroom Modal */}
      {assignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleAssignSubmit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Assign {assignTarget.name}
              </h3>
              <button type="button" onClick={() => setAssignTarget(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Washroom
              </label>
              <select
                value={assignLocId}
                onChange={(e) => setAssignLocId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">Unassign Device</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Section (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. men / women"
                value={assignSection}
                onChange={(e) => setAssignSection(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAssignTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={assignMutation.isPending}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {assignMutation.isPending ? "Saving..." : "Save Assignment"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Sensor Thresholds Modal */}
      {thresholdTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleThresholdSubmit}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Thresholds: {thresholdTarget.label}
              </h3>
              <button type="button" onClick={() => setThresholdTarget(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Warning Threshold ({thresholdTarget.unit || "value"})
              </label>
              <input
                type="number"
                step="any"
                value={warnVal}
                onChange={(e) => setWarnVal(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Critical Threshold ({thresholdTarget.unit || "value"})
              </label>
              <input
                type="number"
                step="any"
                value={critVal}
                onChange={(e) => setCritVal(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setThresholdTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={thresholdMutation.isPending}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {thresholdMutation.isPending ? "Saving..." : "Save Thresholds"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
