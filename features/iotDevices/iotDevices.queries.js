import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import IotDevicesApi from "./iotDevices.api";

export const IOT_KEYS = {
  all: ["iotDevices"],
  devices: (companyId) => [...IOT_KEYS.all, "list", String(companyId || "")],
  readings: (companyId, category, deviceId) => [
    ...IOT_KEYS.all,
    "readings",
    String(companyId || ""),
    String(category || "all"),
    String(deviceId || "all"),
  ],
  locationDashboard: (companyId, locationId) => [
    ...IOT_KEYS.all,
    "locationDashboard",
    String(companyId || ""),
    String(locationId || ""),
  ],
};

export const useIotDevices = (companyId) => {
  return useQuery({
    queryKey: IOT_KEYS.devices(companyId),
    queryFn: () => IotDevicesApi.listDevices({ companyId }),
    enabled: Boolean(companyId),
  });
};

export const useIotReadings = ({ companyId, category, deviceId, limit = 100 }) => {
  return useQuery({
    queryKey: IOT_KEYS.readings(companyId, category, deviceId),
    queryFn: () =>
      IotDevicesApi.queryReadings({
        companyId,
        category: category === "all" ? null : category,
        deviceId: deviceId === "all" ? null : deviceId,
        limit,
      }),
    enabled: Boolean(companyId),
    refetchInterval: 15000,
  });
};

export const useLocationIotDashboard = ({
  companyId,
  locationId,
  limit = 50,
  autoRefresh = true,
}) => {
  return useQuery({
    queryKey: IOT_KEYS.locationDashboard(companyId, locationId),
    queryFn: () =>
      IotDevicesApi.getLocationIotDashboard({ companyId, locationId, limit }),
    enabled: Boolean(companyId && locationId),
    refetchInterval: autoRefresh ? 5000 : false,
  });
};

export const useRegisterIotDevice = (companyId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => IotDevicesApi.registerDevice({ ...payload, company_id: companyId }),
    onSuccess: () => {
      toast.success("IoT device registered!");
      qc.invalidateQueries({ queryKey: IOT_KEYS.devices(companyId) });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err.message || "Failed to register device");
    },
  });
};

export const useAssignIotDevice = (companyId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ deviceId, locationId, sectionKey }) =>
      IotDevicesApi.assignDevice(deviceId, {
        company_id: companyId,
        location_id: locationId,
        section_key: sectionKey,
      }),
    onSuccess: () => {
      toast.success("Device washroom assignment updated!");
      qc.invalidateQueries({ queryKey: IOT_KEYS.devices(companyId) });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err.message || "Failed to assign device");
    },
  });
};

export const useUpdateSensorThresholds = (companyId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sensorId, ...payload }) =>
      IotDevicesApi.updateSensorThresholds(sensorId, payload),
    onSuccess: () => {
      toast.success("Sensor thresholds updated!");
      qc.invalidateQueries({ queryKey: IOT_KEYS.devices(companyId) });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err.message || "Failed to update thresholds");
    },
  });
};

export const useGenerateBotKey = (companyId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (deviceId) => IotDevicesApi.generateBotKey(deviceId),
    onSuccess: () => {
      toast.success("Bot API key generated!");
      qc.invalidateQueries({ queryKey: IOT_KEYS.all });
      if (companyId) {
        qc.invalidateQueries({ queryKey: IOT_KEYS.devices(companyId) });
      }
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err.message || "Failed to generate bot key");
    },
  });
};
