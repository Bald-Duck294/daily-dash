"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowLeft,
  Cpu,
  Search,
  ChevronDown,
  Check,
  X,
  Plus,
  Trash2,
} from "lucide-react";
import { useCompanyId } from "@/providers/CompanyProvider";
import { useCompanies } from "@/features/companies/queries/companies.queries";
import { useGetAllLocations } from "@/features/locations/locations.queries";
import { useRegisterIotDevice } from "@/features/iotDevices/iotDevices.queries";
import BotKeyModal from "@/components/iot/BotKeyModal";

const SENSOR_PRESETS = [
  {
    category: "odor",
    sensor_code: "mq137_nh3",
    label: "Ammonia (NH3)",
    unit: "raw",
    warning_threshold: 1200,
    critical_threshold: 2500,
    config: { cooldown_minutes: 15, direction: "above" },
  },
  {
    category: "odor",
    sensor_code: "mq136_h2s",
    label: "Hydrogen Sulfide (H2S)",
    unit: "raw",
    warning_threshold: 1200,
    critical_threshold: 2500,
    config: { cooldown_minutes: 15, direction: "above" },
  },
  {
    category: "pir_footfall",
    sensor_code: "pir_1",
    label: "PIR Footfall Sensor",
    unit: "count",
    warning_threshold: 40,
    critical_threshold: 60,
    config: { cooldown_minutes: 30, auto_assign_task: true, direction: "above" },
  },
  {
    category: "water_level",
    sensor_code: "water_1",
    label: "Water Tank Level",
    unit: "%",
    warning_threshold: 25,
    critical_threshold: 10,
    config: { cooldown_minutes: 30, direction: "below" },
  },
  {
    category: "climate",
    sensor_code: "dht22_temp",
    label: "Temperature (DHT22)",
    unit: "C",
    warning_threshold: 35,
    critical_threshold: 42,
    config: { cooldown_minutes: 30, direction: "above" },
  },
  {
    category: "climate",
    sensor_code: "dht22_humidity",
    label: "Humidity (DHT22)",
    unit: "%",
    warning_threshold: 80,
    critical_threshold: 90,
    config: { cooldown_minutes: 30, direction: "above" },
  },
];

function SearchableWashroomSelect({
  locations = [],
  value,
  onChange,
  placeholder = "Leave Unassigned",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const ref = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 40);
  }, [isOpen]);

  const selectedLoc = useMemo(
    () => locations.find((l) => String(l.id) === String(value)),
    [locations, value]
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return locations;
    return locations.filter(
      (l) =>
        l.name?.toLowerCase().includes(q) ||
        String(l.id).includes(q)
    );
  }, [locations, searchTerm]);

  return (
    <div className="relative w-full" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen((p) => !p)}
        className="w-full flex items-center justify-between rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3.5 py-2.5 text-sm text-left cursor-pointer"
      >
        <span className="truncate">
          {selectedLoc ? `${selectedLoc.name} (#${selectedLoc.id})` : placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] shadow-xl overflow-hidden">
          <div className="p-2 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search washroom name or ID..."
              className="w-full text-sm bg-transparent outline-none"
            />
            {searchTerm && (
              <button type="button" onClick={() => setSearchTerm("")}>
                <X className="w-3.5 h-3.5 text-slate-400" />
              </button>
            )}
          </div>
          <div className="max-h-56 overflow-y-auto py-1">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
              className="w-full px-3 py-2 text-left text-sm flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <span className="text-slate-500">{placeholder}</span>
              {!value && <Check className="w-4 h-4 text-[#5B4BD6]" />}
            </button>
            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-400">
                No washrooms found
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
                      setIsOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-sm flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <span className="truncate pr-2">
                      {loc.name} <span className="text-xs text-slate-400">#{loc.id}</span>
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-[#5B4BD6] shrink-0" />}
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

export default function RegisterIotDevicePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useSelector((state) => state.auth || {});
  const { companyId: providerCompanyId } = useCompanyId();
  const fromSuperadmin = searchParams.get("from") === "superadmin";
  const initialCompanyId = searchParams.get("companyId") || (fromSuperadmin ? "" : providerCompanyId || "");

  const [selectedCompanyId, setSelectedCompanyId] = useState(initialCompanyId);
  const companyId = fromSuperadmin ? selectedCompanyId : (searchParams.get("companyId") || providerCompanyId);

  const { data: companiesRes } = useCompanies(1, 500);
  const companies = useMemo(() => {
    if (Array.isArray(companiesRes?.data)) return companiesRes.data;
    if (Array.isArray(companiesRes)) return companiesRes;
    return [];
  }, [companiesRes]);

  const { data: locationsResponse } = useGetAllLocations(companyId, false, null, null, 500);
  const locations = useMemo(() => {
    if (Array.isArray(locationsResponse?.data)) return locationsResponse.data;
    if (Array.isArray(locationsResponse)) return locationsResponse;
    return [];
  }, [locationsResponse]);

  const registerMutation = useRegisterIotDevice(companyId);

  const backHref = fromSuperadmin
    ? "/iot-devices/superadmin"
    : `/iot-devices${companyId ? `?companyId=${companyId}` : ""}`;

  const [deviceCode, setDeviceCode] = useState("");
  const [name, setName] = useState("");
  const [hardwareType, setHardwareType] = useState("ESP32_V2");
  const [firmwareVersion, setFirmwareVersion] = useState("2.1.0");
  const [macAddress, setMacAddress] = useState("");
  const [status, setStatus] = useState("active");
  const [generateBotKey, setGenerateBotKey] = useState(false);
  const [claimable, setClaimable] = useState(false);
  const [createdBotKey, setCreatedBotKey] = useState(null);
  const [locationId, setLocationId] = useState("");
  const [sectionKey, setSectionKey] = useState("");

  // Optional sensors state (starts empty so adding sensors is completely optional)
  const [selectedSensors, setSelectedSensors] = useState([]);
  const [customSensor, setCustomSensor] = useState({
    category: "odor",
    sensor_code: "",
    label: "",
    unit: "raw",
    warning_threshold: "",
    critical_threshold: "",
  });

  const togglePreset = (preset) => {
    setSelectedSensors((prev) => {
      const exists = prev.some((s) => s.sensor_code === preset.sensor_code);
      if (exists) return prev.filter((s) => s.sensor_code !== preset.sensor_code);
      return [...prev, { ...preset }];
    });
  };

  const updateSelectedThreshold = (sensorCode, field, val) => {
    setSelectedSensors((prev) =>
      prev.map((s) =>
        s.sensor_code === sensorCode ? { ...s, [field]: val } : s
      )
    );
  };

  const addCustomSensorRow = () => {
    if (!customSensor.sensor_code.trim()) {
      toast.error("Enter a sensor code first");
      return;
    }
    if (selectedSensors.some((s) => s.sensor_code === customSensor.sensor_code.trim())) {
      toast.error("Sensor code already selected");
      return;
    }
    setSelectedSensors((prev) => [
      ...prev,
      {
        category: customSensor.category,
        sensor_code: customSensor.sensor_code.trim(),
        label: customSensor.label.trim() || customSensor.sensor_code.trim(),
        unit: customSensor.unit.trim() || null,
        warning_threshold: customSensor.warning_threshold === "" ? null : Number(customSensor.warning_threshold),
        critical_threshold: customSensor.critical_threshold === "" ? null : Number(customSensor.critical_threshold),
      },
    ]);
    setCustomSensor({
      category: "odor",
      sensor_code: "",
      label: "",
      unit: "raw",
      warning_threshold: "",
      critical_threshold: "",
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!companyId) {
      toast.error("Please select an organization");
      return;
    }
    if (!deviceCode.trim()) {
      toast.error("Device Code is required");
      return;
    }

    registerMutation.mutate(
      {
        company_id: companyId,
        device_code: deviceCode.trim(),
        name: name.trim() || deviceCode.trim(),
        hardware_type: hardwareType,
        firmware_version: firmwareVersion.trim() || null,
        mac_address: macAddress.trim() || null,
        status,
        claimable,
        generate_bot_key: generateBotKey || hardwareType === "ESP32_S3_VOICE_BOT",
        location_id: locationId || null,
        section_key: sectionKey.trim() || null,
        sensors: selectedSensors,
      },
      {
        onSuccess: (data) => {
          if (data?.bot_key) {
            setCreatedBotKey(data);
          } else {
            router.push(backHref);
          }
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-[#F1F4F9] dark:bg-[#020617] p-4 sm:p-6">
      <Toaster position="top-right" />
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.push(backHref)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#5B4BD6] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {fromSuperadmin ? "Back to Superadmin IoT" : "Back to IoT Devices"}
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E7F0] dark:border-[#1E293B] p-6 space-y-6 shadow-xs"
        >
          <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#5B4BD6] dark:bg-[#6C5CE7]/20 dark:text-[#A29BFE] flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
                Register IoT Device
              </h1>
              <p className="text-xs text-slate-500">
                Link an ESP32 hardware unit to a washroom and optionally choose which sensors to attach
              </p>
            </div>
          </div>

          {/* Device Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(fromSuperadmin || (!companyId && user?.role_id === 1)) && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Organization *
                </label>
                <select
                  required
                  value={selectedCompanyId}
                  onChange={(e) => {
                    setSelectedCompanyId(e.target.value);
                    setLocationId("");
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3.5 py-2.5 text-sm outline-none focus:border-[#5B4BD6]"
                >
                  <option value="">Select Organization *</option>
                  {companies.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Device Code (Unique ID) *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. TOILET_MONITOR_02"
                value={deviceCode}
                onChange={(e) => setDeviceCode(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3.5 py-2.5 text-sm outline-none focus:border-[#5B4BD6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Display Name
              </label>
              <input
                type="text"
                placeholder="e.g. Kolara Gate Sensor Box"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3.5 py-2.5 text-sm outline-none focus:border-[#5B4BD6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Assign Washroom (Optional)
              </label>
              <SearchableWashroomSelect
                locations={locations}
                value={locationId}
                onChange={setLocationId}
                placeholder="Leave Unassigned"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Section (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. men / women / common"
                value={sectionKey}
                onChange={(e) => setSectionKey(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3.5 py-2.5 text-sm outline-none focus:border-[#5B4BD6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Hardware Type
              </label>
              <select
                value={hardwareType}
                onChange={(e) => {
                  const val = e.target.value;
                  setHardwareType(val);
                  if (val === "ESP32_S3_VOICE_BOT") {
                    setGenerateBotKey(true);
                  }
                }}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3.5 py-2.5 text-sm outline-none focus:border-[#5B4BD6]"
              >
                <option value="ESP32_V2">ESP32_V2 (Washroom Sensor Box)</option>
                <option value="ESP32_S3_VOICE_BOT">ESP32_S3_VOICE_BOT (HeyFlow Voice Bot)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Firmware
                </label>
                <input
                  type="text"
                  value={firmwareVersion}
                  onChange={(e) => setFirmwareVersion(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3 py-2.5 text-sm outline-none focus:border-[#5B4BD6]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  MAC Address
                </label>
                <input
                  type="text"
                  placeholder="Optional"
                  value={macAddress}
                  onChange={(e) => setMacAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-3 py-2.5 text-sm outline-none focus:border-[#5B4BD6]"
                />
              </div>
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#020617] px-4 py-3">
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={generateBotKey || hardwareType === "ESP32_S3_VOICE_BOT"}
                    onChange={(e) => setGenerateBotKey(e.target.checked)}
                  />
                  Generate One-Time Bot API Key (x-bot-key)
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={claimable}
                    onChange={(e) => setClaimable(e.target.checked)}
                  />
                  Allow Remote Claim
                </label>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Status:</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-2.5 py-1 text-xs font-semibold"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>

          {/* Optional Sensors Picker */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
                  Sensors (Optional — {selectedSensors.length} selected)
                </h2>
                <p className="text-xs text-slate-500">
                  Select only the sensors wired on this device, or leave empty and add later.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSensors(SENSOR_PRESETS.map((p) => ({ ...p })))}
                  className="text-xs font-semibold px-3 py-1 rounded-full bg-[#EEF2FF] text-[#5B4BD6] cursor-pointer"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSensors([])}
                  className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SENSOR_PRESETS.map((preset) => {
                const activeItem = selectedSensors.find(
                  (s) => s.sensor_code === preset.sensor_code
                );
                const checked = Boolean(activeItem);
                return (
                  <div
                    key={preset.sensor_code}
                    className={`rounded-xl border p-3 transition-all ${
                      checked
                        ? "border-[#5B4BD6] bg-[#F5F6FF] dark:bg-[#5B4BD6]/10"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="flex items-center gap-2 text-xs font-bold">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePreset(preset)}
                        />
                        {preset.label}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {preset.sensor_code}
                      </span>
                    </label>
                    {checked && (
                      <div className="grid grid-cols-2 gap-2 mt-2.5">
                        <div>
                          <span className="text-[10px] font-semibold text-slate-500">
                            Warn ({preset.unit})
                          </span>
                          <input
                            type="number"
                            value={activeItem.warning_threshold ?? ""}
                            onChange={(e) =>
                              updateSelectedThreshold(
                                preset.sensor_code,
                                "warning_threshold",
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-2 py-1 text-xs mt-0.5"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] font-semibold text-slate-500">
                            Crit ({preset.unit})
                          </span>
                          <input
                            type="number"
                            value={activeItem.critical_threshold ?? ""}
                            onChange={(e) =>
                              updateSelectedThreshold(
                                preset.sensor_code,
                                "critical_threshold",
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-2 py-1 text-xs mt-0.5"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add Custom Sensor */}
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-3 space-y-2">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                + Add Custom Sensor (Optional)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                <select
                  value={customSensor.category}
                  onChange={(e) =>
                    setCustomSensor({ ...customSensor, category: e.target.value })
                  }
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-2 py-1.5 text-xs"
                >
                  <option value="odor">Odor</option>
                  <option value="pir_footfall">PIR</option>
                  <option value="water_level">Water</option>
                  <option value="climate">Climate</option>
                </select>
                <input
                  type="text"
                  placeholder="Code"
                  value={customSensor.sensor_code}
                  onChange={(e) =>
                    setCustomSensor({ ...customSensor, sensor_code: e.target.value })
                  }
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-2 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Label"
                  value={customSensor.label}
                  onChange={(e) =>
                    setCustomSensor({ ...customSensor, label: e.target.value })
                  }
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-2 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Unit"
                  value={customSensor.unit}
                  onChange={(e) =>
                    setCustomSensor({ ...customSensor, unit: e.target.value })
                  }
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-2 py-1.5 text-xs"
                />
                <input
                  type="number"
                  placeholder="Warn"
                  value={customSensor.warning_threshold}
                  onChange={(e) =>
                    setCustomSensor({
                      ...customSensor,
                      warning_threshold: e.target.value,
                    })
                  }
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#020617] px-2 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={addCustomSensorRow}
                  className="rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold px-2 py-1.5 inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>

              {selectedSensors.some(
                (s) => !SENSOR_PRESETS.some((p) => p.sensor_code === s.sensor_code)
              ) && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {selectedSensors
                    .filter(
                      (s) => !SENSOR_PRESETS.some((p) => p.sensor_code === s.sensor_code)
                    )
                    .map((cs) => (
                      <span
                        key={cs.sensor_code}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#5B4BD6] text-xs font-semibold"
                      >
                        {cs.label} ({cs.sensor_code})
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedSensors((prev) =>
                              prev.filter((x) => x.sensor_code !== cs.sensor_code)
                            )
                          }
                        >
                          <Trash2 className="w-3 h-3 text-rose-500" />
                        </button>
                      </span>
                    ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                router.push(`/iot-devices${companyId ? `?companyId=${companyId}` : ""}`)
              }
              className="px-5 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="px-6 py-2.5 rounded-full bg-[#5B4BD6] hover:bg-[#4F46E5] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
            >
              {registerMutation.isPending ? "Registering..." : "Register Device"}
            </button>
          </div>
        </form>
      </div>

      <BotKeyModal
        keyData={createdBotKey}
        onClose={() => {
          setCreatedBotKey(null);
          router.push(backHref);
        }}
      />
    </div>
  );
}
