import axiosInstance from "@/shared/api/axios.instance";

export const IotDevicesApi = {
  listDevices: async ({ companyId, status, locationId } = {}) => {
    const res = await axiosInstance.get("/iot/devices", {
      params: {
        ...(companyId ? { companyId } : {}),
        ...(status ? { status } : {}),
        ...(locationId ? { locationId } : {}),
      },
    });
    return res.data?.data || [];
  },

  getDevice: async (id, companyId) => {
    const res = await axiosInstance.get(`/iot/devices/${id}`, {
      params: companyId ? { companyId } : undefined,
    });
    return res.data?.data || null;
  },

  registerDevice: async (payload) => {
    const res = await axiosInstance.post("/iot/devices", payload);
    return res.data?.data;
  },

  updateDevice: async (deviceId, payload) => {
    const res = await axiosInstance.put(`/iot/devices/${deviceId}`, payload);
    return res.data?.data;
  },

  deleteDevice: async (deviceId) => {
    const res = await axiosInstance.delete(`/iot/devices/${deviceId}`);
    return res.data?.data;
  },

  generateBotKey: async (deviceId) => {
    const res = await axiosInstance.post(`/iot/devices/${deviceId}/bot-key`);
    return res.data?.data;
  },

  assignDevice: async (deviceId, payload) => {
    const res = await axiosInstance.post(`/iot/devices/${deviceId}/assign`, payload);
    return res.data?.data;
  },

  addDeviceSensor: async (deviceId, payload) => {
    const res = await axiosInstance.post(`/iot/devices/${deviceId}/sensors`, payload);
    return res.data?.data;
  },

  deleteDeviceSensor: async (sensorId) => {
    const res = await axiosInstance.delete(`/iot/sensors/${sensorId}`);
    return res.data?.data;
  },

  updateSensorThresholds: async (sensorId, payload) => {
    const res = await axiosInstance.put(
      `/iot/sensors/${sensorId}/thresholds`,
      payload,
    );
    return res.data?.data;
  },

  queryReadings: async ({ companyId, locationId, deviceId, category, limit = 100 } = {}) => {
    const res = await axiosInstance.get("/iot/readings", {
      params: {
        ...(companyId ? { companyId } : {}),
        ...(locationId ? { locationId } : {}),
        ...(deviceId ? { deviceId } : {}),
        ...(category ? { category } : {}),
        limit,
      },
    });
    return res.data?.data || [];
  },

  getLocationIotDashboard: async ({ companyId, locationId, limit = 50 } = {}) => {
    const res = await axiosInstance.get(`/iot/location/${locationId}/dashboard`, {
      params: {
        ...(companyId ? { companyId } : {}),
        limit,
      },
    });
    return res.data?.data || null;
  },
};

export default IotDevicesApi;
