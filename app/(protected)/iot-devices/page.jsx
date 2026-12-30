"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  Cpu,
  Plus,
  MapPin,
  Sliders,
  Activity,
  Wifi,
  AlertTriangle,
  X,
  Edit2,
  Trash2,
  Search,
  Check,
  ChevronDown,
  KeyRound,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { useCompanyId } from "@/providers/CompanyProvider";
import { useGetAllLocations } from "@/features/locations/locations.queries";
import IotDevicesApi from "@/features/iotDevices/iotDevices.api";
import BotKeyModal from "@/components/iot/BotKeyModal";
import {
  IOT_KEYS,
  useIotDevices,
  useIotReadings,
  useAssignIotDevice,
  useUpdateSensorThresholds,
  useGenerateBotKey,
} from "@/features/iotDevices/iotDevices.queries";

const SENSOR_PRESETS = [
  { sensor_code: "mq137_nh3", label: "Ammonia (NH3)", category: "odor", unit: "raw", warning_threshold: 1200, critical_threshold: 2500 },
  { sensor_code: "mq136_h2s", label: "Hydrogen Sulfide (H2S)", category: "odor", unit: "raw", warning_threshold: 1200, critical_threshold: 2500 },
  { sensor_code: "pir_1", label: "PIR Footfall Sensor", category: "footfall", unit: "count", warning_threshold: 40, critical_threshold: 60 },
  { sensor_code: "water_1", label: "Water Tank Level", category: "water", unit: "%", warning_threshold: 25, critical_threshold: 10 },
  { sensor_code: "dht22_temp", label: "Temperature (DHT22)", category: "environment", unit: "C", warning_threshold: 35, critical_threshold: 42 },
  { sensor_code: "dht22_humidity", label: "Humidity (DHT22)", category: "environment", unit: "%", warning_threshold: 80, critical_threshold: 90 },
];

function SearchableWashroomSelect({ locations, value, onChange, emptyLabel = "Unassign Device" }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedLocation = useMemo(
    () => locations.find((l) => String(l.id) === String(value)),
    [locations, value]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return locations;
    return locations.filter(
      (l) =>
        (l.name || "").toLowerCase().includes(q) ||
        String(l.id).toLowerCase().includes(q)
    );
  }, [locations, search]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-left hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
      >
        <span className={selectedLocation ? "text-slate-900 font-medium" : "text-slate-500"}>
          {selectedLocation
            ? `${selectedLocation.name} (#${selectedLocation.id})`
            : emptyLabel}
        </span>
        <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
          <div className="p-2 border-b border-slate-100 bg-slate-50/70">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search washroom by name or ID..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto py-1">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
                setSearch("");
              }}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left hover:bg-slate-50 ${
                !value ? "bg-indigo-50/80 text-indigo-700 font-semibold" : "text-slate-600"
              }`}
            >
              <span>{emptyLabel}</span>
              {!value && <Check className="h-3.5 w-3.5 text-indigo-600 shrink-0" />}
            </button>

            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-400">
                No washrooms match &ldquo;{search}&rdquo;
              </div>
            ) : (
              filtered.map((loc) => {
                const isSelected = String(loc.id) === String(value);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      onChange(String(loc.id));
                      setOpen(false);
                      setSearch("");
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left hover:bg-indigo-50 ${
                      isSelected ? "bg-indigo-50/80 text-indigo-700 font-semibold" : "text-slate-700"
                    }`}
                  >
                    <span className="truncate">
                      {loc.name}{" "}
                      <span className="text-slate-400 font-normal">(#{loc.id})</span>
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-indigo-600 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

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
  const router = useRouter();
  const queryClient = useQueryClient();
  const { companyId } = useCompanyId();
  const [activeTab, setActiveTab] = useState("devices");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [deviceFilter, setDeviceFilter] = useState("all");

  // Modals
  const [assignTarget, setAssignTarget] = useState(null);
  const [thresholdTarget, setThresholdTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [addSensorTarget, setAddSensorTarget] = useState(null);
  const [botKeyModalData, setBotKeyModalData] = useState(null);

  // Edit Device Form
  const [editName, setEditName] = useState("");
  const [editHardware, setEditHardware] = useState("ESP32_V2");
  const [editStatus, setEditStatus] = useState("active");
  const [editClaimable, setEditClaimable] = useState(false);
  const [editSensors, setEditSensors] = useState([]);
  const [isSavingDevice, setIsSavingDevice] = useState(false);

  // Add Sensor Form
  const [sensorPresetKey, setSensorPresetKey] = useState("mq137_nh3");
  const [newSensorCode, setNewSensorCode] = useState("mq137_nh3");
  const [newSensorLabel, setNewSensorLabel] = useState("Ammonia (NH3)");
  const [newSensorCategory, setNewSensorCategory] = useState("odor");
  const [newSensorUnit, setNewSensorUnit] = useState("raw");
  const [newSensorWarn, setNewSensorWarn] = useState("1200");
  const [newSensorCrit, setNewSensorCrit] = useState("2500");
  const [isAddingSensor, setIsAddingSensor] = useState(false);

  // Assign Form
  const [assignLocId, setAssignLocId] = useState("");
  const [assignSection, setAssignSection] = useState("");

  // Threshold Form
  const [warnVal, setWarnVal] = useState("");
  const [critVal, setCritVal] = useState("");

  const { data: devices = [], isLoading: loadingDevices } = useIotDevices(companyId);
  const { data: locationsResponse } = useGetAllLocations(companyId, false, null, null, 500);
  const locations = Array.isArray(locationsResponse?.data)
    ? locationsResponse.data
    : Array.isArray(locationsResponse)
      ? locationsResponse
      : [];
  const { data: readings = [], isLoading: loadingReadings } = useIotReadings({
    companyId,
    category: categoryFilter,
    deviceId: deviceFilter,
  });

  const assignMutation = useAssignIotDevice(companyId);
  const thresholdMutation = useUpdateSensorThresholds(companyId);
  const botKeyMutation = useGenerateBotKey(companyId);

  const handleGenerateBotKey = (dev) => {
    if (
      dev.has_bot_key &&
      !window.confirm(
        `Regenerate bot key for "${dev.name}" (${dev.device_code})? The previous key will stop working immediately.`
      )
    ) {
      return;
    }
    botKeyMutation.mutate(dev.id, {
      onSuccess: (data) => {
        if (data?.bot_key) {
          setBotKeyModalData(data);
        }
      },
    });
  };

  const openEditDeviceModal = (dev) => {
    setEditTarget(dev);
    setEditName(dev.name || "");
    setEditHardware(dev.hardware_type || "ESP32_V2");
    setEditStatus(dev.status || "active");
    setEditClaimable(Boolean(dev.claimable));
    setEditSensors(
      (dev.sensors || []).map((s) => ({
        id: s.id,
        sensor_code: s.sensor_code,
        label: s.label,
        category: s.category,
        unit: s.unit || "",
        warning_threshold: s.warning_threshold ?? "",
        critical_threshold: s.critical_threshold ?? "",
      }))
    );
  };

  const toggleEditSensorPreset = (preset) => {
    setEditSensors((prev) => {
      const exists = prev.some((s) => s.sensor_code === preset.sensor_code);
      if (exists) {
        return prev.filter((s) => s.sensor_code !== preset.sensor_code);
      }
      return [
        ...prev,
        {
          id: null,
          sensor_code: preset.sensor_code,
          label: preset.label,
          category: preset.category,
          unit: preset.unit || "",
          warning_threshold: preset.warning_threshold ?? "",
          critical_threshold: preset.critical_threshold ?? "",
        },
      ];
    });
  };

  const updateEditSensorField = (sensorCode, field, value) => {
    setEditSensors((prev) =>
      prev.map((s) => (s.sensor_code === sensorCode ? { ...s, [field]: value } : s))
    );
  };

  const removeEditSensor = (sensorCode) => {
    setEditSensors((prev) => prev.filter((s) => s.sensor_code !== sensorCode));
  };

  const handleEditDeviceSubmit = async (e) => {
    e.preventDefault();
    if (!editTarget || !editName.trim()) return;
    setIsSavingDevice(true);
    try {
      await IotDevicesApi.updateDevice(editTarget.id, {
        name: editName.trim(),
        hardware_type: editHardware.trim() || "ESP32_V2",
        status: editStatus,
        claimable: editClaimable,
      });

      const originalSensors = editTarget.sensors || [];
      const currentCodes = new Set(editSensors.map((s) => s.sensor_code));
      const originalByCode = new Map(originalSensors.map((s) => [s.sensor_code, s]));

      const ops = [];

      // 1. Delete sensors that were removed
      for (const orig of originalSensors) {
        if (!currentCodes.has(orig.sensor_code)) {
          ops.push(IotDevicesApi.deleteDeviceSensor(orig.id));
        }
      }

      // 2. Add new sensors or update modified thresholds
      for (const s of editSensors) {
        const orig = originalByCode.get(s.sensor_code);
        const nextWarn = s.warning_threshold === "" ? null : Number(s.warning_threshold);
        const nextCrit = s.critical_threshold === "" ? null : Number(s.critical_threshold);
        if (!orig) {
          ops.push(
            IotDevicesApi.addDeviceSensor(editTarget.id, {
              sensor_code: s.sensor_code,
              label: s.label,
              category: s.category,
              unit: s.unit || null,
              warning_threshold: nextWarn,
              critical_threshold: nextCrit,
            })
          );
        } else if (
          (orig.warning_threshold ?? null) !== nextWarn ||
          (orig.critical_threshold ?? null) !== nextCrit
        ) {
          ops.push(
            IotDevicesApi.updateSensorThresholds(orig.id, {
              warning_threshold: nextWarn,
              critical_threshold: nextCrit,
            })
          );
        }
      }

      if (ops.length > 0) {
        await Promise.all(ops);
      }

      toast.success("Device & sensors updated");
      setEditTarget(null);
      queryClient.invalidateQueries({ queryKey: IOT_KEYS.all });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update device");
    } finally {
      setIsSavingDevice(false);
    }
  };

  const handleDeleteDevice = async (dev) => {
    if (!window.confirm(`Delete device "${dev.name}" (${dev.device_code})?`)) return;
    try {
      await IotDevicesApi.deleteDevice(dev.id);
      toast.success("Device deleted");
      queryClient.invalidateQueries({ queryKey: IOT_KEYS.all });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete device");
    }
  };

  const openAddSensorModal = (dev) => {
    const preset = SENSOR_PRESETS[0];
    setAddSensorTarget(dev);
    setSensorPresetKey(preset.sensor_code);
    setNewSensorCode(preset.sensor_code);
    setNewSensorLabel(preset.label);
    setNewSensorCategory(preset.category);
    setNewSensorUnit(preset.unit);
    setNewSensorWarn(String(preset.warning_threshold));
    setNewSensorCrit(String(preset.critical_threshold));
  };

  const handlePresetChange = (key) => {
    setSensorPresetKey(key);
    if (key === "custom") {
      setNewSensorCode("");
      setNewSensorLabel("");
      setNewSensorCategory("odor");
      setNewSensorUnit("raw");
      setNewSensorWarn("");
      setNewSensorCrit("");
      return;
    }
    const preset = SENSOR_PRESETS.find((p) => p.sensor_code === key);
    if (preset) {
      setNewSensorCode(preset.sensor_code);
      setNewSensorLabel(preset.label);
      setNewSensorCategory(preset.category);
      setNewSensorUnit(preset.unit);
      setNewSensorWarn(String(preset.warning_threshold));
      setNewSensorCrit(String(preset.critical_threshold));
    }
  };

  const handleAddSensorSubmit = async (e) => {
    e.preventDefault();
    if (!addSensorTarget || !newSensorCode.trim() || !newSensorLabel.trim()) {
      toast.error("Sensor code and label are required");
      return;
    }
    setIsAddingSensor(true);
    try {
      await IotDevicesApi.addDeviceSensor(addSensorTarget.id, {
        sensor_code: newSensorCode.trim(),
        label: newSensorLabel.trim(),
        category: newSensorCategory,
        unit: newSensorUnit.trim() || null,
        warning_threshold: newSensorWarn !== "" ? Number(newSensorWarn) : null,
        critical_threshold: newSensorCrit !== "" ? Number(newSensorCrit) : null,
      });
      toast.success("Sensor added to device");
      setAddSensorTarget(null);
      queryClient.invalidateQueries({ queryKey: IOT_KEYS.all });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add sensor");
    } finally {
      setIsAddingSensor(false);
    }
  };

  const handleDeleteSensor = async (sensor) => {
    if (!window.confirm(`Remove sensor "${sensor.label}" from this device?`)) return;
    try {
      await IotDevicesApi.deleteDeviceSensor(sensor.id);
      toast.success("Sensor removed");
      queryClient.invalidateQueries({ queryKey: IOT_KEYS.all });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to remove sensor");
    }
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
          onClick={() =>
            router.push(`/iot-devices/register${companyId ? `?companyId=${companyId}` : ""}`)
          }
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
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">{dev.name}</h3>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {dev.device_code}
                        </span>
                        {dev.hardware_type === "ESP32_S3_VOICE_BOT" && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                            Voice Bot
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            dev.has_bot_key
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {dev.has_bot_key ? "Key Active" : "No Bot Key"}
                        </span>
                        {dev.claimable && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                            Claimable
                          </span>
                        )}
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

                    <div className="flex items-center gap-1.5 shrink-0">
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
                      <button
                        type="button"
                        title={dev.has_bot_key ? "Regenerate Bot Key" : "Generate Bot Key"}
                        disabled={botKeyMutation.isPending}
                        onClick={() => handleGenerateBotKey(dev)}
                        className="p-1.5 rounded-lg border border-amber-200 text-amber-700 hover:bg-amber-50"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Edit Device"
                        onClick={() => openEditDeviceModal(dev)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete Device"
                        onClick={() => handleDeleteDevice(dev)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Attached Sensors */}
                  <div className="border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Attached Sensors ({dev.sensors?.length || 0})
                      </p>
                      <button
                        type="button"
                        onClick={() => openAddSensorModal(dev)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-50 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Sensor
                      </button>
                    </div>
                    {(!dev.sensors || dev.sensors.length === 0) ? (
                      <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-4 py-4 text-center text-xs text-slate-500">
                        No sensors configured on this device yet. Click <strong>Add Sensor</strong> to attach one.
                      </div>
                    ) : (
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
                            <div className="flex items-center gap-1 shrink-0">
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
                              <button
                                type="button"
                                onClick={() => handleDeleteSensor(sensor)}
                                className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-white"
                                title="Remove Sensor"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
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

      {/* Edit Device Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
          <form
            onSubmit={handleEditDeviceSubmit}
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-4 my-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Edit Device ({editTarget.device_code})
              </h3>
              <button type="button" onClick={() => setEditTarget(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Device Name *
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Hardware Type
                </label>
                <input
                  type="text"
                  value={editHardware}
                  onChange={(e) => setEditHardware(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={editClaimable}
                onChange={(e) => setEditClaimable(e.target.checked)}
              />
              Allow Remote Claim (auto-claim bot key once on boot)
            </label>

            {/* Edit Attached Sensors */}
            <div className="border-t border-slate-200 pt-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Assigned Sensors ({editSensors.length})
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Check or uncheck sensors and adjust thresholds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditSensors([])}
                  className="text-[11px] font-semibold text-rose-600 hover:underline"
                >
                  Clear All
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                {SENSOR_PRESETS.map((preset) => {
                  const activeItem = editSensors.find(
                    (s) => s.sensor_code === preset.sensor_code
                  );
                  const checked = Boolean(activeItem);
                  return (
                    <div
                      key={preset.sensor_code}
                      className={`rounded-lg border p-2.5 transition-all ${
                        checked
                          ? "border-indigo-500 bg-indigo-50/60"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <label className="flex items-center justify-between cursor-pointer">
                        <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleEditSensorPreset(preset)}
                          />
                          {preset.label}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {preset.sensor_code}
                        </span>
                      </label>
                      {checked && (
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          <div>
                            <span className="text-[10px] text-slate-500">
                              Warn ({preset.unit})
                            </span>
                            <input
                              type="number"
                              step="any"
                              value={activeItem.warning_threshold}
                              onChange={(e) =>
                                updateEditSensorField(
                                  preset.sensor_code,
                                  "warning_threshold",
                                  e.target.value
                                )
                              }
                              className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                            />
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500">
                              Crit ({preset.unit})
                            </span>
                            <input
                              type="number"
                              step="any"
                              value={activeItem.critical_threshold}
                              onChange={(e) =>
                                updateEditSensorField(
                                  preset.sensor_code,
                                  "critical_threshold",
                                  e.target.value
                                )
                              }
                              className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Custom (non-preset) sensors already attached */}
                {editSensors
                  .filter(
                    (s) => !SENSOR_PRESETS.some((p) => p.sensor_code === s.sensor_code)
                  )
                  .map((custom) => (
                    <div
                      key={custom.sensor_code}
                      className="rounded-lg border border-indigo-500 bg-indigo-50/60 p-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-800">
                          {custom.label}{" "}
                          <span className="text-[10px] font-mono text-slate-500">
                            ({custom.sensor_code})
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => removeEditSensor(custom.sensor_code)}
                          className="text-rose-500 hover:text-rose-700"
                          title="Remove sensor"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div>
                          <span className="text-[10px] text-slate-500">
                            Warn ({custom.unit || "val"})
                          </span>
                          <input
                            type="number"
                            step="any"
                            value={custom.warning_threshold}
                            onChange={(e) =>
                              updateEditSensorField(
                                custom.sensor_code,
                                "warning_threshold",
                                e.target.value
                              )
                            }
                            className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500">
                            Crit ({custom.unit || "val"})
                          </span>
                          <input
                            type="number"
                            step="any"
                            value={custom.critical_threshold}
                            onChange={(e) =>
                              updateEditSensorField(
                                custom.sensor_code,
                                "critical_threshold",
                                e.target.value
                              )
                            }
                            className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingDevice}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {isSavingDevice ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Sensor Modal */}
      {addSensorTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleAddSensorSubmit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Add Sensor to {addSensorTarget.name}
              </h3>
              <button type="button" onClick={() => setAddSensorTarget(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sensor Preset
              </label>
              <select
                value={sensorPresetKey}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {SENSOR_PRESETS.map((p) => (
                  <option key={p.sensor_code} value={p.sensor_code}>
                    {p.label} ({p.sensor_code})
                  </option>
                ))}
                <option value="custom">Custom Sensor</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sensor Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. mq137_nh3"
                  value={newSensorCode}
                  onChange={(e) => setNewSensorCode(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Label *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ammonia (NH3)"
                  value={newSensorLabel}
                  onChange={(e) => setNewSensorLabel(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={newSensorCategory}
                  onChange={(e) => setNewSensorCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="odor">Odor</option>
                  <option value="footfall">Footfall</option>
                  <option value="water">Water</option>
                  <option value="environment">Environment</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Unit
                </label>
                <input
                  type="text"
                  placeholder="raw, ppm, %, C"
                  value={newSensorUnit}
                  onChange={(e) => setNewSensorUnit(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Warning Threshold
                </label>
                <input
                  type="number"
                  step="any"
                  value={newSensorWarn}
                  onChange={(e) => setNewSensorWarn(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Critical Threshold
                </label>
                <input
                  type="number"
                  step="any"
                  value={newSensorCrit}
                  onChange={(e) => setNewSensorCrit(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddSensorTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isAddingSensor}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {isAddingSensor ? "Adding..." : "Add Sensor"}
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
              <SearchableWashroomSelect
                locations={locations}
                value={assignLocId}
                onChange={setAssignLocId}
                emptyLabel="Unassign Device"
              />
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
      <BotKeyModal
        keyData={botKeyModalData}
        onClose={() => setBotKeyModalData(null)}
      />
    </div>
  );
}
