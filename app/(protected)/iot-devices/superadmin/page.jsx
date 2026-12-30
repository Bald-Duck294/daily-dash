"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast, { Toaster } from "react-hot-toast";
import {
  Cpu,
  Plus,
  Edit2,
  Trash2,
  MapPin,
  Sliders,
  Search,
  Building2,
  Wifi,
  ChevronDown,
  ChevronRight,
  X,
  RefreshCw,
  ShieldAlert,
  KeyRound,
} from "lucide-react";
import IotDevicesApi from "@/features/iotDevices/iotDevices.api";
import BotKeyModal from "@/components/iot/BotKeyModal";
import { useCompanies } from "@/features/companies/queries/companies.queries";
import { useGetAllLocations } from "@/features/locations/locations.queries";

const SENSOR_CATEGORIES = [
  { value: "odor", label: "Odor (NH3 / H2S)" },
  { value: "pir_footfall", label: "PIR Footfall" },
  { value: "water_level", label: "Water Level" },
  { value: "climate", label: "Climate (Temp / Humidity)" },
];

export default function SuperadminIotDevicesPage() {
  const router = useRouter();
  const { user } = useSelector((state) => state.auth || {});
  const queryClient = useQueryClient();

  const [companyFilter, setCompanyFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedDevices, setExpandedDevices] = useState({});

  // Modals
  const [editDeviceTarget, setEditDeviceTarget] = useState(null);
  const [assignTarget, setAssignTarget] = useState(null);
  const [addSensorTarget, setAddSensorTarget] = useState(null);
  const [editSensorTarget, setEditSensorTarget] = useState(null);
  const [botKeyModalData, setBotKeyModalData] = useState(null);
  const [busy, setBusy] = useState(false);

  // Forms
  const [editForm, setEditForm] = useState({
    company_id: "",
    device_code: "",
    name: "",
    hardware_type: "ESP32_V2",
    firmware_version: "",
    mac_address: "",
    status: "active",
  });

  const [assignLocationId, setAssignLocationId] = useState("");
  const [sensorForm, setSensorForm] = useState({
    category: "odor",
    sensor_code: "",
    label: "",
    unit: "raw",
    warning_threshold: "1200",
    critical_threshold: "2500",
  });

  const [editSensorForm, setEditSensorForm] = useState({
    warning_threshold: "",
    critical_threshold: "",
    is_active: true,
  });

  const { data: companiesRes } = useCompanies(1, 500);
  const companies = useMemo(() => {
    if (Array.isArray(companiesRes?.data)) return companiesRes.data;
    if (Array.isArray(companiesRes)) return companiesRes;
    return [];
  }, [companiesRes]);

  const {
    data: devices = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["superadmin-iot-devices", companyFilter],
    queryFn: () =>
      IotDevicesApi.listDevices({
        companyId: companyFilter === "all" ? undefined : companyFilter,
      }),
    enabled: user?.role_id === 1,
  });

  const activeFormCompanyId = assignTarget?.company_id || "";
  const { data: formLocations = [] } = useGetAllLocations(
    activeFormCompanyId,
    false,
    null,
    null,
    500
  );
  const locationList = useMemo(() => {
    if (Array.isArray(formLocations?.data)) return formLocations.data;
    if (Array.isArray(formLocations)) return formLocations;
    return [];
  }, [formLocations]);

  const filteredDevices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return devices;
    return devices.filter((d) => {
      const locName = d.assignments?.[0]?.location?.name || "";
      const compName = d.company?.name || "";
      return (
        d.device_code?.toLowerCase().includes(q) ||
        d.name?.toLowerCase().includes(q) ||
        locName.toLowerCase().includes(q) ||
        compName.toLowerCase().includes(q)
      );
    });
  }, [devices, searchTerm]);

  const stats = useMemo(() => {
    const total = devices.length;
    const active = devices.filter((d) => d.status === "active").length;
    const assigned = devices.filter((d) => d.assignments?.length > 0).length;
    const sensors = devices.reduce((acc, d) => acc + (d.sensors?.length || 0), 0);
    return { total, active, assigned, sensors };
  }, [devices]);

  const refreshDevices = async () => {
    await queryClient.invalidateQueries({ queryKey: ["superadmin-iot-devices"] });
    await refetch();
  };

  const toggleExpand = (id) => {
    setExpandedDevices((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleGenerateBotKey = async (device) => {
    if (
      device.has_bot_key &&
      !window.confirm(
        `Regenerate bot key for "${device.name}" (${device.device_code})? The previous key will stop working immediately.`
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const data = await IotDevicesApi.generateBotKey(device.id);
      if (data?.bot_key) {
        setBotKeyModalData(data);
      }
      toast.success("Bot API key generated");
      await refreshDevices();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to generate bot key");
    } finally {
      setBusy(false);
    }
  };

  const openEditDevice = (device) => {
    setEditDeviceTarget(device);
    setEditForm({
      company_id: String(device.company_id || ""),
      device_code: device.device_code || "",
      name: device.name || "",
      hardware_type: device.hardware_type || "ESP32_V2",
      firmware_version: device.firmware_version || "",
      mac_address: device.mac_address || "",
      status: device.status || "active",
      claimable: Boolean(device.claimable),
    });
  };

  const handleUpdateDevice = async (e) => {
    e.preventDefault();
    if (!editDeviceTarget) return;
    setBusy(true);
    try {
      await IotDevicesApi.updateDevice(editDeviceTarget.id, editForm);
      toast.success("Device updated");
      setEditDeviceTarget(null);
      await refreshDevices();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to update device");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteDevice = async (device) => {
    if (!window.confirm(`Delete device "${device.device_code}"?`)) return;
    setBusy(true);
    try {
      await IotDevicesApi.deleteDevice(device.id);
      toast.success("Device deleted");
      await refreshDevices();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to delete device");
    } finally {
      setBusy(false);
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignTarget || !assignLocationId) return;
    setBusy(true);
    try {
      await IotDevicesApi.assignDevice(assignTarget.id, {
        location_id: assignLocationId,
      });
      toast.success("Washroom assigned");
      setAssignTarget(null);
      setAssignLocationId("");
      await refreshDevices();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to assign");
    } finally {
      setBusy(false);
    }
  };

  const handleAddSensor = async (e) => {
    e.preventDefault();
    if (!addSensorTarget || !sensorForm.sensor_code.trim()) return;
    setBusy(true);
    try {
      await IotDevicesApi.addDeviceSensor(addSensorTarget.id, sensorForm);
      toast.success("Sensor added");
      setAddSensorTarget(null);
      setSensorForm({
        category: "odor",
        sensor_code: "",
        label: "",
        unit: "raw",
        warning_threshold: "1200",
        critical_threshold: "2500",
      });
      await refreshDevices();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to add sensor");
    } finally {
      setBusy(false);
    }
  };

  const openEditSensor = (sensor) => {
    setEditSensorTarget(sensor);
    setEditSensorForm({
      warning_threshold: sensor.warning_threshold ?? "",
      critical_threshold: sensor.critical_threshold ?? "",
      is_active: sensor.is_active !== false,
    });
  };

  const handleUpdateSensor = async (e) => {
    e.preventDefault();
    if (!editSensorTarget) return;
    setBusy(true);
    try {
      await IotDevicesApi.updateSensorThresholds(editSensorTarget.id, {
        warning_threshold: editSensorForm.warning_threshold,
        critical_threshold: editSensorForm.critical_threshold,
        is_active: editSensorForm.is_active,
      });
      toast.success("Sensor updated");
      setEditSensorTarget(null);
      await refreshDevices();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to update sensor");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSensor = async (sensor) => {
    if (!window.confirm(`Delete sensor "${sensor.label}" (${sensor.sensor_code})?`)) {
      return;
    }
    setBusy(true);
    try {
      await IotDevicesApi.deleteDeviceSensor(sensor.id);
      toast.success("Sensor deleted");
      await refreshDevices();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to delete sensor");
    } finally {
      setBusy(false);
    }
  };

  if (user && user.role_id !== 1) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F1F4F9] dark:bg-[#020617] p-6">
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center max-w-md space-y-2">
          <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold">Superadmin Access Required</h2>
          <p className="text-xs text-slate-500">
            This page is restricted to Superadmin users for global IoT device and sensor management.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F4F9] dark:bg-[#020617] p-4 sm:p-6">
      <Toaster position="top-right" />

      <div className="max-w-[1500px] mx-auto space-y-5">
        {/* Header Card */}
        <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E7F0] dark:border-[#1E293B] p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#EEF2FF] text-[#5B4BD6] dark:bg-[#6C5CE7]/20 dark:text-[#A29BFE] flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
                IoT Devices &amp; Sensors (Superadmin)
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Add, edit, assign, and delete IoT hardware and sensor thresholds across all organizations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={refreshDevices}
              className="p-2.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                router.push(
                  `/iot-devices/register?from=superadmin${
                    companyFilter !== "all" ? `&companyId=${companyFilter}` : ""
                  }`
                )
              }
              className="px-4 py-2.5 rounded-full bg-[#5B4BD6] hover:bg-[#4F46E5] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add IoT Device
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: "Total Devices", value: stats.total, color: "border-t-[#5B4BD6]" },
            { label: "Active Devices", value: stats.active, color: "border-t-emerald-500" },
            { label: "Assigned Washrooms", value: stats.assigned, color: "border-t-[#00D2D3]" },
            { label: "Configured Sensors", value: stats.sensors, color: "border-t-amber-500" },
          ].map((k) => (
            <div
              key={k.label}
              className={`bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E7F0] dark:border-[#1E293B] border-t-[3px] ${k.color} p-4`}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {k.label}
              </p>
              <p className="text-2xl font-black mt-1 text-[#0F172A] dark:text-white">
                {k.value}
              </p>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E7F0] dark:border-[#1E293B] p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by device code, name, washroom, or organization..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#020617] text-sm outline-none focus:border-[#5B4BD6]"
            />
          </div>
          <div className="md:col-span-5 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#020617] text-sm outline-none focus:border-[#5B4BD6]"
            >
              <option value="all">All Organizations</option>
              {companies.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Devices List */}
        <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E7F0] dark:border-[#1E293B] overflow-hidden shadow-xs">
          {isLoading ? (
            <div className="p-10 text-center text-sm text-slate-500">Loading IoT devices...</div>
          ) : filteredDevices.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No IoT devices found. Click &ldquo;Add IoT Device&rdquo; to register one.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredDevices.map((device) => {
                const isExpanded = Boolean(expandedDevices[device.id]);
                const assignment = device.assignments?.[0];
                return (
                  <div key={device.id} className="p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleExpand(device.id)}
                          className="mt-0.5 p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                          title="Toggle sensors"
                        >
                          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </button>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#5B4BD6] dark:bg-[#6C5CE7]/20 dark:text-[#A29BFE]">
                              {device.device_code}
                            </span>
                            <span className="font-bold text-sm text-[#0F172A] dark:text-white">
                              {device.name}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                device.status === "active"
                                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
                                  : "bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400"
                              }`}
                            >
                              {device.status}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                            <span>Org: <strong>{device.company?.name || `#${device.company_id}`}</strong></span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#5B4BD6]" />
                              {assignment?.location?.name
                                ? `${assignment.location.name} (#${assignment.location.id})`
                                : "Unassigned"}
                            </span>
                            <span>{device.hardware_type}</span>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                device.has_bot_key
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                  : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                              }`}
                            >
                              {device.has_bot_key ? "Key Active" : "No Bot Key"}
                            </span>
                            {device.claimable && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                                Claimable
                              </span>
                            )}
                            {device.wifi_rssi !== null && device.wifi_rssi !== undefined && (
                              <span className="inline-flex items-center gap-1">
                                <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                                {device.wifi_rssi} dBm
                              </span>
                            )}
                            <span>{device.sensors?.length || 0} sensors</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setAssignTarget(device);
                            setAssignLocationId(assignment?.location_id ? String(assignment.location_id) : "");
                          }}
                          className="px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-[#5B4BD6] hover:text-[#5B4BD6] cursor-pointer"
                        >
                          Assign Washroom
                        </button>
                        <button
                          type="button"
                          onClick={() => setAddSensorTarget(device)}
                          className="px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-pointer"
                        >
                          + Sensor
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGenerateBotKey(device)}
                          disabled={busy}
                          className="p-2 rounded-full border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                          title={device.has_bot_key ? "Regenerate Bot Key" : "Generate Bot Key"}
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditDevice(device)}
                          className="p-2 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#5B4BD6] cursor-pointer"
                          title="Edit Device"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDevice(device)}
                          disabled={busy}
                          className="p-2 rounded-full border border-rose-200 dark:border-rose-900 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          title="Delete Device"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Expanded Sensors Table */}
                    {isExpanded && (
                      <div className="ml-0 sm:ml-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#020617] overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                            <tr>
                              <th className="px-3 py-2 text-left">Sensor</th>
                              <th className="px-3 py-2 text-left">Code</th>
                              <th className="px-3 py-2 text-left">Category</th>
                              <th className="px-3 py-2 text-center">Warning</th>
                              <th className="px-3 py-2 text-center">Critical</th>
                              <th className="px-3 py-2 text-center">Active</th>
                              <th className="px-3 py-2 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                            {(device.sensors || []).map((s) => (
                              <tr key={s.id}>
                                <td className="px-3 py-2 font-semibold">{s.label}</td>
                                <td className="px-3 py-2 font-mono text-[11px]">{s.sensor_code}</td>
                                <td className="px-3 py-2 capitalize">{s.category}</td>
                                <td className="px-3 py-2 text-center font-bold text-amber-600">
                                  {s.warning_threshold ?? "—"} {s.unit || ""}
                                </td>
                                <td className="px-3 py-2 text-center font-bold text-rose-600">
                                  {s.critical_threshold ?? "—"} {s.unit || ""}
                                </td>
                                <td className="px-3 py-2 text-center">
                                  {s.is_active ? "Yes" : "No"}
                                </td>
                                <td className="px-3 py-2 text-right space-x-1">
                                  <button
                                    type="button"
                                    onClick={() => openEditSensor(s)}
                                    className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 text-indigo-600 cursor-pointer"
                                    title="Edit Sensor"
                                  >
                                    <Sliders className="w-3.5 h-3.5 inline" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSensor(s)}
                                    className="p-1.5 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-600 cursor-pointer"
                                    title="Delete Sensor"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 inline" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* EDIT DEVICE MODAL */}
      {editDeviceTarget && (
        <ModalShell title={`Edit ${editDeviceTarget.device_code}`} onClose={() => setEditDeviceTarget(null)}>
          <form onSubmit={handleUpdateDevice} className="space-y-3 text-sm">
            <select
              value={editForm.company_id}
              onChange={(e) => setEditForm({ ...editForm, company_id: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              required
            >
              {companies.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={editForm.device_code}
              onChange={(e) => setEditForm({ ...editForm, device_code: e.target.value })}
              placeholder="Device Code"
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              required
            />
            <input
              type="text"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              placeholder="Device Name"
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={editForm.hardware_type}
                onChange={(e) => setEditForm({ ...editForm, hardware_type: e.target.value })}
                placeholder="Hardware"
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              />
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editForm.claimable)}
                onChange={(e) => setEditForm({ ...editForm, claimable: e.target.checked })}
              />
              Allow Remote Claim (auto-claim bot key once on boot)
            </label>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-full bg-[#5B4BD6] text-white font-bold cursor-pointer"
            >
              {busy ? "Saving..." : "Save Device Changes"}
            </button>
          </form>
        </ModalShell>
      )}

      {/* ASSIGN WASHROOM MODAL */}
      {assignTarget && (
        <ModalShell title={`Assign ${assignTarget.device_code}`} onClose={() => setAssignTarget(null)}>
          <form onSubmit={handleAssignSubmit} className="space-y-3 text-sm">
            <select
              value={assignLocationId}
              onChange={(e) => setAssignLocationId(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              required
            >
              <option value="">Select Washroom *</option>
              {locationList.map((l) => (
                <option key={l.id} value={String(l.id)}>
                  {l.name} (#{l.id})
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-full bg-[#5B4BD6] text-white font-bold cursor-pointer"
            >
              {busy ? "Assigning..." : "Save Washroom Assignment"}
            </button>
          </form>
        </ModalShell>
      )}

      {/* ADD SENSOR MODAL */}
      {addSensorTarget && (
        <ModalShell title={`Add Sensor to ${addSensorTarget.device_code}`} onClose={() => setAddSensorTarget(null)}>
          <form onSubmit={handleAddSensor} className="space-y-3 text-sm">
            <select
              value={sensorForm.category}
              onChange={(e) => setSensorForm({ ...sensorForm, category: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
            >
              {SENSOR_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Sensor Code (e.g. mq137_nh3_2) *"
              value={sensorForm.sensor_code}
              onChange={(e) => setSensorForm({ ...sensorForm, sensor_code: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Label"
                value={sensorForm.label}
                onChange={(e) => setSensorForm({ ...sensorForm, label: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              />
              <input
                type="text"
                placeholder="Unit (raw, %, C)"
                value={sensorForm.unit}
                onChange={(e) => setSensorForm({ ...sensorForm, unit: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Warning Threshold"
                value={sensorForm.warning_threshold}
                onChange={(e) => setSensorForm({ ...sensorForm, warning_threshold: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              />
              <input
                type="number"
                placeholder="Critical Threshold"
                value={sensorForm.critical_threshold}
                onChange={(e) => setSensorForm({ ...sensorForm, critical_threshold: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-full bg-[#5B4BD6] text-white font-bold cursor-pointer"
            >
              {busy ? "Adding..." : "Add Sensor"}
            </button>
          </form>
        </ModalShell>
      )}

      {/* EDIT SENSOR MODAL */}
      {editSensorTarget && (
        <ModalShell title={`Edit ${editSensorTarget.label}`} onClose={() => setEditSensorTarget(null)}>
          <form onSubmit={handleUpdateSensor} className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-500">Warning Threshold</label>
                <input
                  type="number"
                  value={editSensorForm.warning_threshold}
                  onChange={(e) =>
                    setEditSensorForm({ ...editSensorForm, warning_threshold: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">Critical Threshold</label>
                <input
                  type="number"
                  value={editSensorForm.critical_threshold}
                  onChange={(e) =>
                    setEditSensorForm({ ...editSensorForm, critical_threshold: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent mt-1"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={editSensorForm.is_active}
                onChange={(e) =>
                  setEditSensorForm({ ...editSensorForm, is_active: e.target.checked })
                }
              />
              Sensor Active
            </label>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-full bg-[#5B4BD6] text-white font-bold cursor-pointer"
            >
              {busy ? "Saving..." : "Update Sensor"}
            </button>
          </form>
        </ModalShell>
      )}
      <BotKeyModal
        keyData={botKeyModalData}
        onClose={() => setBotKeyModalData(null)}
      />
    </div>
  );
}

function ModalShell({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="font-extrabold text-base">{title}</h3>
          <button type="button" onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
